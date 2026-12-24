-- Autonomous marketing foundation: durable records only.
-- No provider is enabled by this migration. External actions remain disabled until
-- official integrations, consent checks, and a separately hosted worker are configured.

CREATE TABLE IF NOT EXISTS marketing_workspaces (
  organization_id uuid PRIMARY KEY REFERENCES organizations(id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT false,
  automation_mode text NOT NULL DEFAULT 'research_only'
    CHECK (automation_mode IN ('research_only','consent_based_outreach')),
  daily_discovery_limit integer NOT NULL DEFAULT 25
    CHECK (daily_discovery_limit BETWEEN 1 AND 250),
  daily_message_limit integer NOT NULL DEFAULT 5
    CHECK (daily_message_limit BETWEEN 0 AND 50),
  notification_email varchar(254),
  timezone text NOT NULL DEFAULT 'Asia/Kolkata',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS marketing_prospects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  business_name varchar(200) NOT NULL,
  category varchar(120) NOT NULL DEFAULT '',
  location varchar(200) NOT NULL DEFAULT '',
  website_url text NOT NULL DEFAULT '',
  public_profile_url text NOT NULL DEFAULT '',
  contact_name varchar(160) NOT NULL DEFAULT '',
  contact_email varchar(254) NOT NULL DEFAULT '',
  contact_phone varchar(40) NOT NULL DEFAULT '',
  source text NOT NULL CHECK (source IN ('manual','official_api','public_directory','inbound')),
  source_record_id text NOT NULL DEFAULT '',
  research_summary text NOT NULL DEFAULT '',
  fit_score smallint NOT NULL DEFAULT 0 CHECK (fit_score BETWEEN 0 AND 100),
  intent_score smallint NOT NULL DEFAULT 0 CHECK (intent_score BETWEEN 0 AND 100),
  consent_status text NOT NULL DEFAULT 'unknown'
    CHECK (consent_status IN ('unknown','explicit','existing_relationship','withdrawn')),
  consent_evidence text NOT NULL DEFAULT '',
  consent_recorded_at timestamptz,
  lifecycle text NOT NULL DEFAULT 'discovered'
    CHECK (lifecycle IN ('discovered','researched','qualified','proposal_ready','contacted','replied','genuine_enquiry','not_interested','suppressed')),
  last_contacted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, organization_id),
  UNIQUE (organization_id, source, source_record_id)
);

CREATE INDEX IF NOT EXISTS marketing_prospects_pipeline_idx
  ON marketing_prospects(organization_id, lifecycle, fit_score DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS marketing_prospects_email_idx
  ON marketing_prospects(organization_id, lower(contact_email))
  WHERE contact_email <> '';

CREATE TABLE IF NOT EXISTS marketing_suppressions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email_normalized varchar(254) NOT NULL DEFAULT '',
  phone_normalized varchar(40) NOT NULL DEFAULT '',
  reason text NOT NULL CHECK (reason IN ('opt_out','complaint','invalid_contact','manual')),
  source text NOT NULL DEFAULT 'system',
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (email_normalized <> '' OR phone_normalized <> '')
);
CREATE UNIQUE INDEX IF NOT EXISTS marketing_suppressions_email_uq
  ON marketing_suppressions(organization_id, lower(email_normalized))
  WHERE email_normalized <> '';
CREATE UNIQUE INDEX IF NOT EXISTS marketing_suppressions_phone_uq
  ON marketing_suppressions(organization_id, phone_normalized)
  WHERE phone_normalized <> '';

CREATE TABLE IF NOT EXISTS marketing_proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  prospect_id uuid NOT NULL,
  title varchar(240) NOT NULL,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','ready','sent','accepted','rejected','expired')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, organization_id),
  FOREIGN KEY (prospect_id, organization_id)
    REFERENCES marketing_prospects(id, organization_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS marketing_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  prospect_id uuid,
  proposal_id uuid,
  job_type text NOT NULL CHECK (job_type IN ('discover','research','draft_proposal','send_email','sync_replies','classify_reply','notify_owner')),
  status text NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued','running','completed','retry','failed','cancelled','blocked')),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  idempotency_key varchar(200) NOT NULL,
  attempts smallint NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 10),
  available_at timestamptz NOT NULL DEFAULT now(),
  locked_at timestamptz,
  last_error_code varchar(100),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (prospect_id, organization_id)
    REFERENCES marketing_prospects(id, organization_id) ON DELETE CASCADE,
  FOREIGN KEY (proposal_id, organization_id)
    REFERENCES marketing_proposals(id, organization_id) ON DELETE CASCADE,
  UNIQUE (organization_id, idempotency_key)
);
CREATE INDEX IF NOT EXISTS marketing_jobs_ready_idx
  ON marketing_jobs(status, available_at, created_at)
  WHERE status IN ('queued','retry');

CREATE TABLE IF NOT EXISTS marketing_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  prospect_id uuid NOT NULL,
  channel text NOT NULL CHECK (channel IN ('email','whatsapp','instagram','facebook','linkedin','x','other')),
  provider_message_id text NOT NULL DEFAULT '',
  direction text NOT NULL CHECK (direction IN ('inbound','outbound')),
  subject varchar(300) NOT NULL DEFAULT '',
  body text NOT NULL,
  intent text NOT NULL DEFAULT 'unclassified'
    CHECK (intent IN ('unclassified','genuine_enquiry','pricing_request','not_interested','opt_out','complaint','other')),
  received_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, organization_id),
  FOREIGN KEY (prospect_id, organization_id)
    REFERENCES marketing_prospects(id, organization_id) ON DELETE CASCADE,
  UNIQUE (organization_id, channel, provider_message_id, direction)
);

CREATE INDEX IF NOT EXISTS marketing_conversations_intent_idx
  ON marketing_conversations(organization_id, intent, received_at DESC);

CREATE TABLE IF NOT EXISTS marketing_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  prospect_id uuid,
  conversation_id uuid,
  notification_type text NOT NULL
    CHECK (notification_type IN ('genuine_enquiry','complaint','system_failure','daily_summary')),
  title varchar(240) NOT NULL,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','sent','failed','read')),
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (prospect_id, organization_id)
    REFERENCES marketing_prospects(id, organization_id) ON DELETE CASCADE,
  FOREIGN KEY (conversation_id, organization_id)
    REFERENCES marketing_conversations(id, organization_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS marketing_notifications_pending_idx
  ON marketing_notifications(organization_id, status, created_at DESC);

-- Ensure conversation-linked notifications cannot point across organisations.
CREATE OR REPLACE FUNCTION marketing_notification_org_guard()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.conversation_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM marketing_conversations c
    WHERE c.id = NEW.conversation_id AND c.organization_id = NEW.organization_id
  ) THEN
    RAISE EXCEPTION 'marketing notification conversation organisation mismatch';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS marketing_notification_org_guard_trigger ON marketing_notifications;
CREATE TRIGGER marketing_notification_org_guard_trigger
  BEFORE INSERT OR UPDATE ON marketing_notifications
  FOR EACH ROW EXECUTE FUNCTION marketing_notification_org_guard();

