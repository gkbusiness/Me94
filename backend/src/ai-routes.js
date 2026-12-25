import { z } from "zod";
import { timingSafeEqual } from "node:crypto";

const taskSchema = z.object({
  taskType: z.enum([
    "internal_research",
    "draft_generation",
    "lead_classification",
    "internal_report",
    "external_message_draft",
    "bulk_campaign_plan",
    "public_publish",
    "pricing_exception",
    "financial_action",
    "account_permission_change",
    "irreversible_data_change"
  ]),
  title: z.string().trim().min(3).max(200),
  instructions: z.string().trim().min(5).max(6000),
  inputData: z.record(z.string(), z.unknown()).default({})
}).strict();

const approvalSchema = z.object({
  decision: z.enum(["approve", "reject"]),
  note: z.string().trim().max(1000).optional().default("")
}).strict();

const INTERNAL_TASK_TYPES = new Set([
  "internal_research",
  "draft_generation",
  "lead_classification",
  "internal_report"
]);

const HIGH_IMPACT_TASK_TYPES = new Set([
  "external_message_draft",
  "bulk_campaign_plan",
  "public_publish",
  "pricing_exception",
  "financial_action",
  "account_permission_change",
  "irreversible_data_change"
]);

const STARTER_AGENTS = [
  ["master_orchestrator", "BusinessOS Master AI", "orchestrator"],
  ["research_agent", "Research Agent", "research"],
  ["qualification_agent", "Lead Qualification Agent", "qualification"],
  ["content_agent", "Marketing Content Agent", "content"],
  ["conversation_agent", "Customer Conversation Agent", "conversation"],
  ["crm_agent", "CRM Agent", "crm"],
  ["analytics_agent", "Analytics Agent", "analytics"],
  ["quality_agent", "Quality and Policy Agent", "quality"]
];

function sameSecret(received, expected) {
  if (!received || !expected) return false;
  const a = Buffer.from(String(received));
  const b = Buffer.from(String(expected));
  return a.length === b.length && timingSafeEqual(a, b);
}

async function logEvent(pool, data) {
  await pool.query(
    `INSERT INTO ai_execution_events
      (organization_id, task_id, agent_id, actor_type, actor_key, event_type, event_data)
     VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)`,
    [
      data.organizationId,
      data.taskId || null,
      data.agentId || null,
      data.actorType || "system",
      data.actorKey || null,
      data.eventType,
      JSON.stringify(data.eventData || {})
    ]
  );
}

async function ensureStarterAgents(pool, organizationId, userId) {
  for (const [key, name, role] of STARTER_AGENTS) {
    await pool.query(
      `INSERT INTO ai_agents
        (organization_id, agent_key, display_name, agent_role, created_by, status)
       VALUES ($1,$2,$3,$4,$5,'planned')
       ON CONFLICT (organization_id, agent_key) DO NOTHING`,
      [organizationId, key, name, role, userId]
    );
  }
}

async function dispatchInternalTask(pool, task) {
  const webhookUrl = process.env.N8N_TASK_WEBHOOK_URL;
  const webhookToken = process.env.N8N_WEBHOOK_TOKEN;

  if (!INTERNAL_TASK_TYPES.has(task.task_type)) {
    await logEvent(pool, {
      organizationId: task.organization_id,
      taskId: task.id,
      actorType: "system",
      eventType: "ai.task.awaiting_connector",
      eventData: { reason: "external_action_connector_not_enabled" }
    });
    return { dispatched: false, reason: "external_action_connector_not_enabled" };
  }

  if (!webhookUrl || !webhookToken) {
    return { dispatched: false, reason: "n8n_not_configured" };
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "authorization": "Bearer " + webhookToken
    },
    body: JSON.stringify({
      event: "businessos.ai.task.created",
      task: {
        id: task.id,
        organizationId: task.organization_id,
        taskType: task.task_type,
        title: task.title,
        instructions: task.instructions,
        inputData: task.input_data,
        attempt: task.attempt_count
      },
      callback: process.env.BUSINESSOS_AI_CALLBACK_URL || null
    }),
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 500);
    throw new Error("n8n_webhook_http_" + response.status + ": " + detail);
  }

  await pool.query(
    "UPDATE ai_tasks SET status='assigned', assigned_agent_id=(SELECT id FROM ai_agents WHERE organization_id=$1 AND agent_key='master_orchestrator'), updated_at=now() WHERE id=$2 AND organization_id=$1",
    [task.organization_id, task.id]
  );
  await logEvent(pool, {
    organizationId: task.organization_id,
    taskId: task.id,
    actorType: "orchestrator",
    actorKey: "master_orchestrator",
    eventType: "ai.task.dispatched",
    eventData: { destination: "n8n" }
  });
  return { dispatched: true };
}

export function registerAiRoutes(app, { pool, requireAuth, requireMembership }) {
  // n8n callback: isolated by a dedicated service token, not a browser session.
  app.post("/api/v1/internal/ai/tasks/:taskId/result", async (req, res, next) => {
    try {
      const expected = process.env.N8N_CALLBACK_TOKEN;
      const received = (req.get("authorization") || "").replace(/^Bearer\\s+/i, "");
      if (!sameSecret(received, expected)) return res.status(401).json({ error: "service_authentication_required" });

      const parsed = z.object({
        organizationId: z.string().uuid(),
        status: z.enum(["completed", "failed"]),
        outputData: z.record(z.string(), z.unknown()).optional().default({}),
        errorCode: z.string().max(100).optional(),
        errorSummary: z.string().max(1000).optional()
      }).strict().safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "invalid_callback" });

      const { organizationId, status, outputData, errorCode, errorSummary } = parsed.data;
      const updated = await pool.query(
        `UPDATE ai_tasks
            SET status=$1, output_data=$2::jsonb, error_code=$3, error_summary=$4,
                completed_at=now(), updated_at=now()
          WHERE id=$5 AND organization_id=$6 AND status IN ('assigned','running')
          RETURNING id`,
        [status, JSON.stringify(outputData), errorCode || null, errorSummary || null, req.params.taskId, organizationId]
      );
      if (!updated.rowCount) return res.status(404).json({ error: "active_task_not_found" });
      await logEvent(pool, {
        organizationId,
        taskId: req.params.taskId,
        actorType: "orchestrator",
        actorKey: "n8n",
        eventType: "ai.task." + status,
        eventData: { errorCode: errorCode || null }
      });
      res.json({ ok: true });
    } catch (error) { next(error); }
  });

  app.get("/api/v1/organizations/:organizationId/ai/agents", requireAuth, requireMembership, async (req, res, next) => {
    try {
      await ensureStarterAgents(pool, req.organizationId, req.session.userId);
      const result = await pool.query(
        `SELECT id, agent_key, display_name, description, agent_role, provider_key,
                model_key, status, permissions, configuration, created_at, updated_at
           FROM ai_agents WHERE organization_id=$1 ORDER BY created_at, display_name`,
        [req.organizationId]
      );
      res.json({ agents: result.rows });
    } catch (error) { next(error); }
  });

  app.get("/api/v1/organizations/:organizationId/ai/tasks", requireAuth, requireMembership, async (req, res, next) => {
    try {
      const result = await pool.query(
        `SELECT id, parent_task_id, assigned_agent_id, task_type, title, status,
                risk_level, requires_approval, attempt_count, max_attempts,
                error_code, error_summary, created_at, updated_at, completed_at
           FROM ai_tasks WHERE organization_id=$1
           ORDER BY created_at DESC LIMIT 100`,
        [req.organizationId]
      );
      res.json({ tasks: result.rows });
    } catch (error) { next(error); }
  });

  app.get("/api/v1/organizations/:organizationId/ai/approvals", requireAuth, requireMembership, async (req, res, next) => {
    try {
      const result = await pool.query(
        `SELECT id, task_id, action_type, action_summary, status, requested_at, expires_at
           FROM ai_approvals WHERE organization_id=$1
           ORDER BY requested_at DESC LIMIT 100`,
        [req.organizationId]
      );
      res.json({ approvals: result.rows });
    } catch (error) { next(error); }
  });

  app.post("/api/v1/organizations/:organizationId/ai/tasks", requireAuth, requireMembership, async (req, res, next) => {
    const parsed = taskSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "invalid_task", details: parsed.error.flatten() });
    const task = parsed.data;
    const requiresApproval = HIGH_IMPACT_TASK_TYPES.has(task.taskType);
    const riskLevel = requiresApproval ? "high" : "low";
    const client = await pool.connect();
    try {
      await ensureStarterAgents(pool, req.organizationId, req.session.userId);
      await client.query("BEGIN");
      const created = await client.query(
        `INSERT INTO ai_tasks
          (organization_id, created_by, task_type, title, instructions, input_data,
           status, risk_level, requires_approval, idempotency_key)
         VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10)
         RETURNING *`,
        [
          req.organizationId, req.session.userId, task.taskType, task.title,
          task.instructions, JSON.stringify(task.inputData),
          requiresApproval ? "waiting_approval" : "queued",
          riskLevel, requiresApproval, req.get("idempotency-key") || null
        ]
      );
      const row = created.rows[0];
      if (requiresApproval) {
        await client.query(
          `INSERT INTO ai_approvals
            (organization_id, task_id, action_type, action_summary, action_payload)
           VALUES ($1,$2,$3,$4,$5::jsonb)`,
          [req.organizationId, row.id, task.taskType, task.title, JSON.stringify(task.inputData)]
        );
      }
      await client.query(
        `INSERT INTO ai_execution_events
          (organization_id, task_id, actor_type, actor_key, event_type, event_data)
         VALUES ($1,$2,'owner','owner','ai.task.created',$3::jsonb)`,
        [req.organizationId, row.id, JSON.stringify({ taskType: task.taskType, requiresApproval })]
      );
      await client.query("COMMIT");

      let dispatch = { dispatched: false, reason: requiresApproval ? "owner_approval_required" : "n8n_not_configured" };
      if (!requiresApproval) {
        try { dispatch = await dispatchInternalTask(pool, row); }
        catch (error) {
          await pool.query(
            "UPDATE ai_tasks SET status='failed', error_code='n8n_dispatch_failed', error_summary=$1, updated_at=now() WHERE id=$2 AND organization_id=$3",
            [String(error.message).slice(0, 1000), row.id, req.organizationId]
          );
          await logEvent(pool, {
            organizationId: req.organizationId, taskId: row.id,
            actorType: "system", eventType: "ai.task.dispatch_failed",
            eventData: { message: String(error.message).slice(0, 300) }
          });
          return res.status(502).json({ error: "n8n_dispatch_failed", taskId: row.id });
        }
      }
      res.status(201).json({ task: { id: row.id, status: requiresApproval ? "waiting_approval" : dispatch.dispatched ? "assigned" : "queued" }, dispatch });
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {});
      if (error.code === "23505") return res.status(409).json({ error: "duplicate_task" });
      next(error);
    } finally { client.release(); }
  });

  app.post("/api/v1/organizations/:organizationId/ai/approvals/:approvalId/decision", requireAuth, requireMembership, async (req, res, next) => {
    const parsed = approvalSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "invalid_approval_decision" });
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const found = await client.query(
        `SELECT a.*, t.task_type, t.status AS task_status
           FROM ai_approvals a JOIN ai_tasks t
             ON t.id=a.task_id AND t.organization_id=a.organization_id
          WHERE a.id=$1 AND a.organization_id=$2 AND a.status='pending'
          FOR UPDATE OF a,t`,
        [req.params.approvalId, req.organizationId]
      );
      if (!found.rowCount) {
        await client.query("ROLLBACK");
        return res.status(404).json({ error: "pending_approval_not_found" });
      }
      const approval = found.rows[0];
      const nextApprovalStatus = parsed.data.decision === "approve" ? "approved" : "rejected";
      const nextTaskStatus = parsed.data.decision === "approve" ? (INTERNAL_TASK_TYPES.has(approval.task_type) ? "queued" : "blocked") : "cancelled";
      await client.query(
        `UPDATE ai_approvals SET status=$1, reviewed_by=$2, reviewed_at=now(), review_note=$3
          WHERE id=$4 AND organization_id=$5`,
        [nextApprovalStatus, req.session.userId, parsed.data.note, approval.id, req.organizationId]
      );
      await client.query(
        "UPDATE ai_tasks SET status=$1, updated_at=now() WHERE id=$2 AND organization_id=$3",
        [nextTaskStatus, approval.task_id, req.organizationId]
      );
      await client.query(
        `INSERT INTO ai_execution_events
          (organization_id, task_id, actor_type, actor_key, event_type, event_data)
         VALUES ($1,$2,'owner','owner','ai.approval.' || $3,$4::jsonb)`,
        [req.organizationId, approval.task_id, nextApprovalStatus, JSON.stringify({ approvalId: approval.id, note: parsed.data.note })]
      );
      await client.query("COMMIT");

      // An approval authorizes review of the proposed action, not an unconfigured
      // external connector. Only internal task types are dispatched in this release.
      let dispatch = { dispatched: false, reason: "external_action_connector_not_enabled" };
      if (parsed.data.decision === "approve" && INTERNAL_TASK_TYPES.has(approval.task_type)) {
        const taskResult = await pool.query("SELECT * FROM ai_tasks WHERE id=$1 AND organization_id=$2", [approval.task_id, req.organizationId]);
        try { dispatch = await dispatchInternalTask(pool, taskResult.rows[0]); }
        catch (error) {
          await pool.query("UPDATE ai_tasks SET status='failed', error_code='n8n_dispatch_failed', error_summary=$1, updated_at=now() WHERE id=$2 AND organization_id=$3", [String(error.message).slice(0,1000), approval.task_id, req.organizationId]);
          return res.status(502).json({ error: "n8n_dispatch_failed" });
        }
      }
      res.json({ approvalId: approval.id, status: nextApprovalStatus, taskStatus: nextTaskStatus, dispatch });
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {});
      next(error);
    } finally { client.release(); }
  });
}
