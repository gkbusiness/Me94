ALTER TABLE users
  ADD COLUMN IF NOT EXISTS email_verified_at timestamptz;

-- Existing accounts predate mandatory verification. Preserve their existing access;
-- all newly created accounts must verify their email before portal login.
UPDATE users SET email_verified_at = created_at
WHERE email_verified_at IS NULL;

CREATE TABLE IF NOT EXISTS auth_action_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose varchar(24) NOT NULL CHECK (purpose IN ('verify_email','password_reset')),
  token_hash char(64) NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS auth_action_tokens_user_purpose_idx
  ON auth_action_tokens(user_id,purpose,expires_at DESC)
  WHERE consumed_at IS NULL;

ALTER TABLE organization_memberships
  ADD COLUMN IF NOT EXISTS staff_permissions jsonb NOT NULL DEFAULT '["tasks.read"]'::jsonb;

CREATE TABLE IF NOT EXISTS staff_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email_normalized varchar(254) NOT NULL,
  token_hash char(64) NOT NULL UNIQUE,
  permissions jsonb NOT NULL DEFAULT '["tasks.read"]'::jsonb,
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS staff_invites_lookup_idx
  ON staff_invitations(token_hash,expires_at)
  WHERE accepted_at IS NULL;

CREATE INDEX IF NOT EXISTS memberships_role_user_idx
  ON organization_memberships(user_id,role);
\nCREATE TABLE IF NOT EXISTS auth_rate_limits (\n  key_hash char(64) NOT NULL,\n  window_start timestamptz NOT NULL,\n  hits integer NOT NULL DEFAULT 0,\n  expires_at timestamptz NOT NULL,\n  PRIMARY KEY(key_hash,window_start)\n);\nCREATE INDEX IF NOT EXISTS auth_rate_limits_expiry_idx ON auth_rate_limits(expires_at);\n