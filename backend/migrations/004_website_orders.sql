CREATE TABLE IF NOT EXISTS website_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number varchar(24) NOT NULL UNIQUE DEFAULT ('BOS-' || upper(substr(encode(gen_random_bytes(8),'hex'),1,12))),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_by uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  business_category varchar(40) NOT NULL,
  business_name varchar(160) NOT NULL,
  contact_phone varchar(40) NOT NULL DEFAULT '',
  customer_notes text NOT NULL DEFAULT '',
  configuration jsonb NOT NULL DEFAULT '{}'::jsonb CHECK(jsonb_typeof(configuration)='object'),
  selected_features jsonb NOT NULL DEFAULT '[]'::jsonb CHECK(jsonb_typeof(selected_features)='array'),
  status varchar(24) NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted','reviewing','quote_sent','approved','in_progress','customer_review','completed','cancelled')),
  quote_amount numeric(12,2) CHECK(quote_amount IS NULL OR quote_amount>=0),
  currency char(3) NOT NULL DEFAULT 'INR',
  payment_status varchar(20) NOT NULL DEFAULT 'not_required' CHECK(payment_status IN ('not_required','pending','paid','failed','refunded')),
  razorpay_order_id varchar(80) UNIQUE,
  razorpay_payment_id varchar(80) UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(id,organization_id)
);
CREATE INDEX IF NOT EXISTS website_orders_org_created_idx ON website_orders(organization_id,created_at DESC);
CREATE INDEX IF NOT EXISTS website_orders_customer_idx ON website_orders(created_by,created_at DESC);
CREATE INDEX IF NOT EXISTS website_orders_status_idx ON website_orders(status,created_at DESC);

CREATE TABLE IF NOT EXISTS website_order_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  organization_id uuid NOT NULL,
  actor_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  event_type varchar(40) NOT NULL,
  note varchar(1000) NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY(order_id,organization_id) REFERENCES website_orders(id,organization_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS website_order_events_order_idx ON website_order_events(order_id,created_at ASC);

CREATE TABLE IF NOT EXISTS website_order_payment_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES website_orders(id) ON DELETE CASCADE,
  razorpay_order_id varchar(80) NOT NULL UNIQUE,
  amount_paise bigint NOT NULL CHECK(amount_paise>0),
  currency char(3) NOT NULL DEFAULT 'INR',
  status varchar(20) NOT NULL DEFAULT 'created' CHECK(status IN ('created','authorized','captured','failed','refunded')),
  razorpay_payment_id varchar(80) UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS website_order_payment_attempts_order_idx ON website_order_payment_attempts(order_id,created_at DESC);

CREATE TABLE IF NOT EXISTS payment_webhook_events (
  provider_event_id varchar(120) PRIMARY KEY,
  provider varchar(30) NOT NULL,
  event_type varchar(100) NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now()
);
