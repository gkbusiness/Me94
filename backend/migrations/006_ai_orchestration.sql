-- BusinessOS AI orchestration foundation.
-- Provider credentials are deliberately NOT stored in PostgreSQL.
-- All application queries must include the authenticated organization_id.

CREATE TABLE IF NOT EXISTS ai_agents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  agent_key varchar(80) NOT NULL,
  display_name varchar(120) NOT NULL,
  description text NOT NULL DEFAULT '',
  agent_role varchar(40) NOT NULL CHECK (agent_role IN (
    'orchestrator','research','qualification','content','conversation',
    'crm','analytics','quality','support','custom'
  )),
  provider_key varchar(40),
  model_key varchar(120),
  status varchar(20) NOT NULL DEFAULT 'planned'
    CHECK (status IN ('planned','configured','active','paused','error','archived')),
  permissions jsonb NOT NULL DEFAULT '{}'::jsonb,
  configuration jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, agent_key),
  UNIQUE (organization_id, id)
);

CREATE TABLE IF NOT EXISTS ai_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  parent_task_id uuid,
  assigned_agent_id uuid,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  task_type varchar(80) NOT NULL,
  title varchar(200) NOT NULL,
  instructions text NOT NULL,
  input_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  output_data jsonb,
  status varchar(24) NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued','planning','assigned','running','waiting_approval','blocked','completed','failed','cancelled')),
  risk_level varchar(16) NOT NULL DEFAULT 'low'
    CHECK (risk_level IN ('low','medium','high','critical')),
  requires_approval boolean NOT NULL DEFAULT false,
  idempotency_key varchar(160),
  attempt_count integer NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  max_attempts integer NOT NULL DEFAULT 3 CHECK (max_attempts BETWEEN 1 AND 10),
  scheduled_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  error_code varchar(100),
  error_summary text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ai_tasks_parent_same_org_fk
    FOREIGN KEY (organization_id, parent_task_id)
    REFERENCES ai_tasks(organization_id, id) ON DELETE SET NULL (parent_task_id),
  CONSTRAINT ai_tasks_agent_same_org_fk
    FOREIGN KEY (organization_id, assigned_agent_id)
    REFERENCES ai_agents(organization_id, id) ON DELETE SET NULL (assigned_agent_id),
  UNIQUE (organization_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS ai_tasks_queue_idx
  ON ai_tasks(status, scheduled_at, created_at)
  WHERE status IN ('queued','assigned','waiting_approval');
CREATE INDEX IF NOT EXISTS ai_tasks_org_created_idx
  ON ai_tasks(organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS ai_tasks_agent_status_idx
  ON ai_tasks(organization_id, assigned_agent_id, status);

CREATE TABLE IF NOT EXISTS ai_approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  task_id uuid NOT NULL,
  action_type varchar(80) NOT NULL,
  action_summary text NOT NULL,
  action_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status varchar(16) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','approved','rejected','expired','cancelled')),
  requested_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  reviewed_by uuid REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  review_note text,
  CONSTRAINT ai_approvals_task_same_org_fk
    FOREIGN KEY (organization_id, task_id)
    REFERENCES ai_tasks(organization_id, id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ai_approvals_pending_idx
  ON ai_approvals(organization_id, requested_at DESC)
  WHERE status = 'pending';

CREATE TABLE IF NOT EXISTS ai_execution_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  task_id uuid,
  agent_id uuid,
  actor_type varchar(20) NOT NULL
    CHECK (actor_type IN ('owner','system','orchestrator','agent','provider')),
  actor_key varchar(100),
  event_type varchar(100) NOT NULL,
  event_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ai_events_task_same_org_fk
    FOREIGN KEY (organization_id, task_id)
    REFERENCES ai_tasks(organization_id, id) ON DELETE SET NULL (task_id),
  CONSTRAINT ai_events_agent_same_org_fk
    FOREIGN KEY (organization_id, agent_id)
    REFERENCES ai_agents(organization_id, id) ON DELETE SET NULL (agent_id)
);

CREATE INDEX IF NOT EXISTS ai_events_org_created_idx
  ON ai_execution_events(organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS ai_events_task_created_idx
  ON ai_execution_events(task_id, created_at);

CREATE TABLE IF NOT EXISTS ai_provider_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  provider_key varchar(40) NOT NULL,
  display_name varchar(100) NOT NULL,
  model_key varchar(120),
  endpoint_url text,
  secret_reference varchar(200),
  status varchar(20) NOT NULL DEFAULT 'not_configured'
    CHECK (status IN ('not_configured','configured','active','disabled','error')),
  usage_limit jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, provider_key)
);

-- Starter agent definitions are created per organization by the application
-- after an owner explicitly enables the AI workspace. No global tenant data
-- is inserted by this migration.
