-- BusinessOS autonomous acquisition foundation.
-- Discovery records are separate from CRM leads until qualified and converted.
CREATE TABLE IF NOT EXISTS acquisition_prospects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  business_name varchar(180) NOT NULL,
  business_category varchar(120) NOT NULL DEFAULT '',
  country_code char(2) NOT NULL DEFAULT 'IN',
  region varchar(120) NOT NULL DEFAULT '',
  city varchar(120) NOT NULL DEFAULT '',
  website_url text NOT NULL DEFAULT '',
  normalized_domain varchar(255) NOT NULL DEFAULT '',
  source_channel varchar(24) NOT NULL CHECK (source_channel IN ('google_maps','instagram','facebook_page','facebook_group','linkedin','x','business_website','referral','manual','other')),
  source_url text NOT NULL DEFAULT '',
  source_record_id varchar(180) NOT NULL DEFAULT '',
  business_email varchar(254) NOT NULL DEFAULT '',
  qualification_status varchar(20) NOT NULL DEFAULT 'unreviewed' CHECK (qualification_status IN ('unreviewed','researching','qualified','disqualified','converted','suppressed')),
  qualification_score smallint NOT NULL DEFAULT 0 CHECK (qualification_score BETWEEN 0 AND 100),
  qualification_reasons jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(qualification_reasons)='array'),
  research_data jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(research_data)='object'),
  discovered_at timestamptz NOT NULL DEFAULT now(),
  last_researched_at timestamptz,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(id, organization_id)
);
CREATE INDEX IF NOT EXISTS acquisition_prospects_org_status_idx
  ON acquisition_prospects(organization_id, qualification_status, qualification_score DESC, discovered_at DESC);
CREATE INDEX IF NOT EXISTS acquisition_prospects_org_channel_idx
  ON acquisition_prospects(organization_id, source_channel, discovered_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS acquisition_prospects_org_domain_idx
  ON acquisition_prospects(organization_id, normalized_domain)
  WHERE normalized_domain <> '';

CREATE TABLE IF NOT EXISTS acquisition_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  prospect_id uuid NOT NULL,
  channel varchar(20) NOT NULL CHECK (channel IN ('email','whatsapp','instagram','facebook','linkedin','x','phone')),
  consent_status varchar(16) NOT NULL CHECK (consent_status IN ('granted','revoked','expired')),
  consent_basis varchar(24) NOT NULL CHECK (consent_basis IN ('explicit_opt_in','customer_initiated','existing_relationship')),
  evidence_description varchar(1000) NOT NULL,
  evidence_url text NOT NULL DEFAULT '',
  captured_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  revoked_at timestamptz,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (prospect_id, organization_id)
    REFERENCES acquisition_prospects(id, organization_id) ON DELETE CASCADE,
  CHECK (expires_at IS NULL OR expires_at > captured_at),
  CHECK ((consent_status <> 'revoked') OR revoked_at IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS acquisition_consents_lookup_idx
  ON acquisition_consents(organization_id, prospect_id, channel, consent_status, expires_at DESC);

CREATE TABLE IF NOT EXISTS acquisition_suppressions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  channel varchar(20) NOT NULL CHECK (channel IN ('email','whatsapp','instagram','facebook','linkedin','x','phone')),
  normalized_destination_hash char(64) NOT NULL,
  reason varchar(40) NOT NULL CHECK (reason IN ('opt_out','complaint','invalid_destination','policy_block','manual_request')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, channel, normalized_destination_hash)
);
CREATE INDEX IF NOT EXISTS acquisition_suppressions_org_created_idx
  ON acquisition_suppressions(organization_id, created_at DESC);

CREATE TABLE IF NOT EXISTS acquisition_activity_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  prospect_id uuid,
  actor_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  event_type varchar(48) NOT NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(details)='object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (prospect_id, organization_id)
    REFERENCES acquisition_prospects(id, organization_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS acquisition_activity_org_created_idx
  ON acquisition_activity_events(organization_id, created_at DESC);
