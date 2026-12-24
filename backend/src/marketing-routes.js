import { randomUUID } from "node:crypto";
import { z } from "zod";

const uuid = z.string().uuid();
const prospectSchema = z.object({
  businessName: z.string().trim().min(2).max(200),
  category: z.string().trim().max(120).default(""),
  location: z.string().trim().max(200).default(""),
  websiteUrl: z.string().trim().url().max(2000).or(z.literal("")).default(""),
  publicProfileUrl: z.string().trim().url().max(2000).or(z.literal("")).default(""),
  contactName: z.string().trim().max(160).default(""),
  contactEmail: z.string().trim().email().max(254).or(z.literal("")).default(""),
  contactPhone: z.string().trim().max(40).default(""),
  source: z.enum(["manual", "official_api", "public_directory", "inbound"]).default("manual"),
  sourceRecordId: z.string().trim().max(300).default(""),
  researchSummary: z.string().max(10000).default(""),
  fitScore: z.number().int().min(0).max(100).default(0)
}).strict();

const proposalSchema = z.object({
  prospectId: uuid,
  title: z.string().trim().min(3).max(240),
  body: z.string().trim().min(30).max(20000)
}).strict();

function ownerGuard(req, res) {
  if (!["owner", "admin"].includes(req.organizationRole)) {
    res.status(403).json({ error: "owner_permission_required" });
    return false;
  }
  return true;
}

function validation(res, parsed) {
  if (parsed.success) return false;
  res.status(400).json({ error: "invalid_input", details: parsed.error.flatten() });
  return true;
}

async function audit(pool, req, action, type, id) {
  await pool.query(
    "INSERT INTO audit_events (organization_id, actor_user_id, action, entity_type, entity_id) VALUES ($1,$2,$3,$4,$5)",
    [req.organizationId, req.session.userId, action, type, id]
  );
}

export function registerMarketingRoutes(app, { pool, requireAuth, requireMembership }) {
  const guard = [requireAuth, requireMembership];

  app.get("/api/v1/organizations/:organizationId/marketing/overview", ...guard, async (req, res, next) => {
    try {
      const [workspace, prospects, proposals, enquiries, notifications] = await Promise.all([
        pool.query("SELECT enabled,automation_mode,daily_discovery_limit,daily_message_limit,notification_email,timezone,updated_at FROM marketing_workspaces WHERE organization_id=$1", [req.organizationId]),
        pool.query("SELECT lifecycle,count(*)::int AS total FROM marketing_prospects WHERE organization_id=$1 GROUP BY lifecycle", [req.organizationId]),
        pool.query("SELECT count(*)::int AS total FROM marketing_proposals WHERE organization_id=$1", [req.organizationId]),
        pool.query("SELECT count(*)::int AS total FROM marketing_conversations WHERE organization_id=$1 AND intent IN ('genuine_enquiry','pricing_request')", [req.organizationId]),
        pool.query("SELECT count(*)::int AS total FROM marketing_notifications WHERE organization_id=$1 AND status='pending'", [req.organizationId])
      ]);
      res.json({
        automation: workspace.rows[0] || {
          enabled: false,
          automation_mode: "research_only",
          daily_discovery_limit: 25,
          daily_message_limit: 0,
          notification_email: null,
          timezone: "Asia/Kolkata"
        },
        prospects: prospects.rows,
        proposals: proposals.rows[0].total,
        genuineEnquiries: enquiries.rows[0].total,
        pendingNotifications: notifications.rows[0].total,
        operationalStatus: "not_connected",
        note: "Discovery adapters, AI inference, outbound delivery and background workers are not connected."
      });
    } catch (error) { next(error); }
  });

  app.get("/api/v1/organizations/:organizationId/marketing/prospects", ...guard, async (req, res, next) => {
    try {
      const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 50, 1), 100);
      const offset = Math.max(Number.parseInt(req.query.offset, 10) || 0, 0);
      const lifecycle = String(req.query.lifecycle || "").slice(0, 30);
      const result = await pool.query(
        "SELECT id,business_name,category,location,website_url,public_profile_url,contact_name,contact_email,contact_phone,source,research_summary,fit_score,consent_status,lifecycle,created_at,updated_at FROM marketing_prospects WHERE organization_id=$1 AND ($2='' OR lifecycle=$2) ORDER BY fit_score DESC,created_at DESC LIMIT $3 OFFSET $4",
        [req.organizationId, lifecycle, limit, offset]
      );
      res.json({ prospects: result.rows, limit, offset });
    } catch (error) { next(error); }
  });

  app.post("/api/v1/organizations/:organizationId/marketing/prospects", ...guard, async (req, res, next) => {
    if (!ownerGuard(req, res)) return;
    const parsed = prospectSchema.safeParse(req.body);
    if (validation(res, parsed)) return;
    try {
      const v = parsed.data;
      const sourceRecordId = v.sourceRecordId || (v.source === "manual" ? randomUUID() : "");
      if (!sourceRecordId) return res.status(400).json({ error: "source_record_id_required" });
      const result = await pool.query(
        "INSERT INTO marketing_prospects (organization_id,business_name,category,location,website_url,public_profile_url,contact_name,contact_email,contact_phone,source,source_record_id,research_summary,fit_score) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT (organization_id,source,source_record_id) DO UPDATE SET business_name=EXCLUDED.business_name,category=EXCLUDED.category,location=EXCLUDED.location,website_url=EXCLUDED.website_url,public_profile_url=EXCLUDED.public_profile_url,contact_name=EXCLUDED.contact_name,contact_email=EXCLUDED.contact_email,contact_phone=EXCLUDED.contact_phone,research_summary=EXCLUDED.research_summary,fit_score=EXCLUDED.fit_score,updated_at=now() RETURNING id,business_name,category,location,contact_email,source,fit_score,consent_status,lifecycle,created_at",
        [req.organizationId,v.businessName,v.category,v.location,v.websiteUrl,v.publicProfileUrl,v.contactName,v.contactEmail.toLowerCase(),v.contactPhone,v.source,sourceRecordId,v.researchSummary,v.fitScore]
      );
      await audit(pool, req, "marketing.prospect_saved", "marketing_prospect", result.rows[0].id);
      res.status(201).json({ prospect: result.rows[0] });
    } catch (error) { next(error); }
  });

  app.get("/api/v1/organizations/:organizationId/marketing/proposals", ...guard, async (req, res, next) => {
    try {
      const result = await pool.query(
        "SELECT p.id,p.prospect_id,p.title,p.body,p.status,p.created_at,p.updated_at,m.business_name FROM marketing_proposals p JOIN marketing_prospects m ON m.id=p.prospect_id AND m.organization_id=p.organization_id WHERE p.organization_id=$1 ORDER BY p.created_at DESC LIMIT 100",
        [req.organizationId]
      );
      res.json({ proposals: result.rows });
    } catch (error) { next(error); }
  });

  app.post("/api/v1/organizations/:organizationId/marketing/proposals", ...guard, async (req, res, next) => {
    if (!ownerGuard(req, res)) return;
    const parsed = proposalSchema.safeParse(req.body);
    if (validation(res, parsed)) return;
    try {
      const v = parsed.data;
      const result = await pool.query(
        "INSERT INTO marketing_proposals (organization_id,prospect_id,title,body,status) SELECT $1,id,$3,$4,'draft' FROM marketing_prospects WHERE id=$2 AND organization_id=$1 RETURNING id,prospect_id,title,body,status,created_at",
        [req.organizationId,v.prospectId,v.title,v.body]
      );
      if (!result.rowCount) return res.status(404).json({ error: "prospect_not_found" });
      await audit(pool, req, "marketing.proposal_drafted", "marketing_proposal", result.rows[0].id);
      res.status(201).json({ proposal: result.rows[0], delivery: "not_sent" });
    } catch (error) { next(error); }
  });

  app.get("/api/v1/organizations/:organizationId/marketing/notifications", ...guard, async (req, res, next) => {
    try {
      const result = await pool.query(
        "SELECT id,prospect_id,conversation_id,notification_type,title,body,status,created_at FROM marketing_notifications WHERE organization_id=$1 ORDER BY created_at DESC LIMIT 100",
        [req.organizationId]
      );
      res.json({ notifications: result.rows });
    } catch (error) { next(error); }
  });
}
