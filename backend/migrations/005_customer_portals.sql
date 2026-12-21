ALTER TABLE customers
  ADD COLUMN IF NOT EXISTS portal_user_id uuid UNIQUE REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE website_orders
  ADD COLUMN IF NOT EXISTS customer_id uuid;

DO $$ BEGIN
  ALTER TABLE website_orders
    ADD CONSTRAINT website_orders_customer_org_fk
    FOREIGN KEY (customer_id, organization_id)
    REFERENCES customers(id, organization_id)
    ON DELETE SET NULL (customer_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS customer_portal_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL,
  email_normalized varchar(254) NOT NULL,
  token_hash char(64) NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (customer_id, organization_id)
    REFERENCES customers(id, organization_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS customer_portal_invites_lookup_idx
  ON customer_portal_invitations(token_hash, expires_at) WHERE accepted_at IS NULL;
