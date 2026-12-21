CREATE TABLE IF NOT EXISTS products (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 sku varchar(80) NOT NULL, name varchar(160) NOT NULL, description text NOT NULL DEFAULT '',
 unit_price numeric(14,2) NOT NULL DEFAULT 0 CHECK(unit_price>=0),
 quantity_on_hand integer NOT NULL DEFAULT 0 CHECK(quantity_on_hand>=0),
 reorder_level integer NOT NULL DEFAULT 0 CHECK(reorder_level>=0),
 created_by uuid REFERENCES users(id) ON DELETE SET NULL,
 is_active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(organization_id,sku), UNIQUE(id,organization_id)
);
CREATE TABLE IF NOT EXISTS stock_movements (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 product_id uuid NOT NULL,
 quantity_change integer NOT NULL CHECK(quantity_change<>0),
 reason varchar(240) NOT NULL,
 created_by uuid REFERENCES users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(product_id,organization_id) REFERENCES products(id,organization_id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS invoices (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 customer_id uuid,
 invoice_number varchar(50) NOT NULL,
 issue_date date NOT NULL DEFAULT CURRENT_DATE,
 due_date date,
 currency char(3) NOT NULL DEFAULT 'INR',
 subtotal numeric(14,2) NOT NULL DEFAULT 0 CHECK(subtotal>=0),
 tax numeric(14,2) NOT NULL DEFAULT 0 CHECK(tax>=0),
 total numeric(14,2) GENERATED ALWAYS AS (subtotal+tax) STORED,
 status varchar(20) NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','sent','partially_paid','paid','overdue','void')),
 notes text NOT NULL DEFAULT '',
 created_by uuid REFERENCES users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(organization_id,invoice_number),
 FOREIGN KEY(customer_id,organization_id) REFERENCES customers(id,organization_id) ON DELETE SET NULL (customer_id)
);
CREATE TABLE IF NOT EXISTS invoice_payments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 invoice_id uuid NOT NULL,
 amount numeric(14,2) NOT NULL CHECK(amount>0),
 payment_date date NOT NULL DEFAULT CURRENT_DATE,
 method varchar(40) NOT NULL DEFAULT 'other',
 reference varchar(120) NOT NULL DEFAULT '',
 created_by uuid REFERENCES users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(invoice_id,organization_id) REFERENCES invoices(id,organization_id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS expenses (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 description varchar(240) NOT NULL,
 category varchar(80) NOT NULL DEFAULT 'general',
 amount numeric(14,2) NOT NULL CHECK(amount>0),
 expense_date date NOT NULL DEFAULT CURRENT_DATE,
 vendor varchar(160) NOT NULL DEFAULT '',
 status varchar(20) NOT NULL DEFAULT 'recorded' CHECK(status IN ('recorded','reimbursed','void')),
 created_by uuid REFERENCES users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS employees (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 full_name varchar(140) NOT NULL,
 email varchar(254) NOT NULL,
 job_title varchar(120) NOT NULL DEFAULT '',
 department varchar(100) NOT NULL DEFAULT '',
 employment_status varchar(20) NOT NULL DEFAULT 'active' CHECK(employment_status IN ('active','on_leave','inactive')),
 created_by uuid REFERENCES users(id) ON DELETE SET NULL,
 start_date date,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(organization_id,email), UNIQUE(id,organization_id)
);
CREATE TABLE IF NOT EXISTS support_tickets (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 customer_id uuid,
 subject varchar(200) NOT NULL,
 description text NOT NULL DEFAULT '',
 priority varchar(12) NOT NULL DEFAULT 'normal' CHECK(priority IN ('low','normal','high','urgent')),
 status varchar(20) NOT NULL DEFAULT 'open' CHECK(status IN ('open','in_progress','waiting','resolved','closed')),
 created_by uuid REFERENCES users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(customer_id,organization_id) REFERENCES customers(id,organization_id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS marketing_campaigns (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 name varchar(160) NOT NULL,
 channel varchar(40) NOT NULL DEFAULT 'other',
 status varchar(20) NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','scheduled','active','paused','completed')),
 budget numeric(14,2) NOT NULL DEFAULT 0 CHECK(budget>=0),
 starts_at timestamptz, ends_at timestamptz,
 created_by uuid REFERENCES users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK(ends_at IS NULL OR starts_at IS NULL OR ends_at>=starts_at)
);
CREATE INDEX IF NOT EXISTS products_org_name_idx ON products(organization_id,name);
CREATE INDEX IF NOT EXISTS invoices_org_date_idx ON invoices(organization_id,issue_date DESC);
CREATE INDEX IF NOT EXISTS expenses_org_date_idx ON expenses(organization_id,expense_date DESC);
CREATE INDEX IF NOT EXISTS tickets_org_status_idx ON support_tickets(organization_id,status,created_at DESC);
CREATE INDEX IF NOT EXISTS employees_org_status_idx ON employees(organization_id,employment_status);
CREATE INDEX IF NOT EXISTS campaigns_org_status_idx ON marketing_campaigns(organization_id,status);
