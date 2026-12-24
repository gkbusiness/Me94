import { z } from "zod";

const uuid = z.string().uuid();
const prospectSchema = z.object({
  businessName: z.string().trim().min(2).max(180),
  businessCategory: z.string().trim().max(120).default(""),
  countryCode: z.string().trim().length(2).default("IN"),
  region: z.string().trim().max(120).default(""),
  city: z.string().trim().max(120).default(""),
  websiteUrl: z.string().url().max(2000).or(z.literal("")).default(""),
  normalizedDomain: z.string().trim().toLowerCase().max(255).default(""),
  sourceChannel: z.enum(["google_maps","instagram","facebook_page","facebook_group","linkedin","x","business_website","referral","manual","other"]),
  sourceUrl: z.string().url().max(2000).or(z.literal("")).default(""),
  sourceRecordId: z.string().trim().max(180).default(""),
  businessEmail: z.string().trim().email().max(254).or(z.literal("")).default("")
}).strict();

const consentSchema = z.object({
  channel: z.enum(["email","whatsapp","instagram","facebook","linkedin","x","phone"]),
  consentBasis: z.enum(["explicit_opt_in","customer_initiated","existing_relationship"]),
  evidenceDescription: z.string().trim().min(8).max(1000),
  evidenceUrl: z.string().url().max(2000).or(z.literal("")).default(""),
  expiresAt: z.string().datetime().nullable().default(null)
}).strict();

function pagination(req) {
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 50, 1), 100);
  const offset = Math.max(Number.parseInt(req.query.offset, 10) || 0, 0);
  return { limit, offset };
}

export function registerAcquisitionRoutes(app, { pool, requireAuth, requireMembership }) {
  const guard = [requireAuth, requireMembership];
  const base = "/api/v1/organizations/:organizationId/acquisition";

  app.get(base + "/prospects", ...guard, async (req, res, next) => {
    try {
      const { limit, offset } = pagination(req);
      const status = String(req.query.status || "").slice(0, 20);
      const result = await pool.query(
        "SELECT id,business_name,business_category,country_code,region,city,website_url,source_channel,source_url,qualification_status,qualification_score,qualification_reasons,discovered_at,last_researched_at,created_at,updated_at FROM acquisition_prospects WHERE organization_id=$1 AND ($2='' OR qualification_status=$2) ORDER BY qualification_score DESC,discovered_at DESC LIMIT $3 OFFSET $4",
        [req.organizationId, status, limit, offset]
      );
      res.json({ prospects: result.rows, limit, offset });
    } catch (error) { next(error); }
  });

  app.post(base + "/prospects", ...guard, async (req, res, next) => {
    const parsed = prospectSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "invalid_input", details: parsed.error.flatten() });
    try {
      const v = parsed.data;
      const result = await pool.query(
        "INSERT INTO acquisition_prospects (organization_id,business_name,business_category,country_code,region,city,website_url,normalized_domain,source_channel,source_url,source_record_id,business_email,created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT (organization_id,normalized_domain) WHERE normalized_domain <> '' DO UPDATE SET business_name=EXCLUDED.business_name,business_category=EXCLUDED.business_category,website_url=EXCLUDED.website_url,source_channel=EXCLUDED.source_channel,source_url=EXCLUDED.source_url,updated_at=now() RETURNING *",
        [req.organizationId,v.businessName,v.businessCategory,v.countryCode.toUpperCase(),v.region,v.city,v.websiteUrl,v.normalizedDomain,v.sourceChannel,v.sourceUrl,v.sourceRecordId,v.businessEmail.toLowerCase(),req.session.userId]
      );
      await pool.query(
        "INSERT INTO acquisition_activity_events (organization_id,prospect_id,actor_user_id,event_type,details) VALUES ($1,$2,$3,'prospect.discovered',$4)",
        [req.organizationId,result.rows[0].id,req.session.userId,JSON.stringify({ sourceChannel:v.sourceChannel })]
      );
      await pool.query(
        "INSERT INTO audit_events (organization_id,actor_user_id,action,entity_type,entity_id) VALUES ($1,$2,'acquisition.prospect.upserted','acquisition_prospect',$3)",
        [req.organizationId,req.session.userId,result.rows[0].id]
      );
      res.status(201).json({ prospect: result.rows[0] });
    } catch (error) { next(error); }
  });

  app.patch(base + "/prospects/:id/qualification", ...guard, async (req, res, next) => {
    if (!uuid.safeParse(req.params.id).success) return res.status(400).json({ error: "invalid_id" });
    const parsed = z.object({
      status: z.enum(["unreviewed","researching","qualified","disqualified","converted","suppressed"]),
      score: z.number().int().min(0).max(100),
      reasons: z.array(z.string().trim().min(1).max(240)).max(12).default([])
    }).strict().safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "invalid_input", details: parsed.error.flatten() });
    try {
      const v = parsed.data;
      const result = await pool.query(
        "UPDATE acquisition_prospects SET qualification_status=$3,qualification_score=$4,qualification_reasons=$5::jsonb,last_researched_at=now(),updated_at=now() WHERE organization_id=$1 AND id=$2 RETURNING *",
        [req.organizationId,req.params.id,v.status,v.score,JSON.stringify(v.reasons)]
      );
      if (!result.rowCount) return res.status(404).json({ error: "prospect_not_found" });
      await pool.query(
        "INSERT INTO acquisition_activity_events (organization_id,prospect_id,actor_user_id,event_type,details) VALUES ($1,$2,$3,'prospect.qualified',$4)",
        [req.organizationId,req.params.id,req.session.userId,JSON.stringify({ status:v.status, score:v.score })]
      );
      res.json({ prospect: result.rows[0] });
    } catch (error) { next(error); }
  });

  app.post(base + "/prospects/:id/consents", ...guard, async (req, res, next) => {
    if (!uuid.safeParse(req.params.id).success) return res.status(400).json({ error: "invalid_id" });
    const parsed = consentSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "invalid_input", details: parsed.error.flatten() });
    try {
      const v = parsed.data;
      const prospect = await pool.query(
        "SELECT id FROM acquisition_prospects WHERE organization_id=$1 AND id=$2",
        [req.organizationId,req.params.id]
      );
      if (!prospect.rowCount) return res.status(404).json({ error: "prospect_not_found" });
      const result = await pool.query(
        "INSERT INTO acquisition_consents (organization_id,prospect_id,channel,consent_status,consent_basis,evidence_description,evidence_url,expires_at,created_by) VALUES ($1,$2,$3,'granted',$4,$5,$6,$7,$8) RETURNING id,prospect_id,channel,consent_status,consent_basis,evidence_description,evidence_url,captured_at,expires_at",
        [req.organizationId,req.params.id,v.channel,v.consentBasis,v.evidenceDescription,v.evidenceUrl,v.expiresAt,req.session.userId]
      );
      await pool.query(
        "INSERT INTO acquisition_activity_events (organization_id,prospect_id,actor_user_id,event_type,details) VALUES ($1,$2,$3,'consent.recorded',$4)",
        [req.organizationId,req.params.id,req.session.userId,JSON.stringify({ channel:v.channel, basis:v.consentBasis })]
      );
      await pool.query(
        "INSERT INTO audit_events (organization_id,actor_user_id,action,entity_type,entity_id) VALUES ($1,$2,'acquisition.consent.recorded','acquisition_consent',$3)",
        [req.organizationId,req.session.userId,result.rows[0].id]
      );
      res.status(201).json({ consent: result.rows[0] });
    } catch (error) { next(error); }
  });
}
