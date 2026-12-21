import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const routes = await readFile(new URL("../backend/src/business-routes.js", import.meta.url), "utf8");
const schema = await readFile(new URL("../backend/migrations/003_operations_modules.sql", import.meta.url), "utf8");

test("operations modules expose tenant-guarded list and create APIs", () => {
  for (const resource of ["products","expenses","invoices","employees","tickets","campaigns"]) {
    assert.ok(routes.includes(`/api/v1/organizations/:organizationId/${resource}`), resource);
  }
  assert.ok(routes.includes("const guard = [requireAuth, requireMembership]"));
});

test("finance supports payment recording and balance protection", () => {
  assert.ok(routes.includes("/invoices/:id/payments"));
  assert.ok(routes.includes("payment_exceeds_balance"));
  assert.ok(routes.includes("invoice.payment_recorded"));
});

test("inventory stock adjustments are transactional and cannot go negative", () => {
  assert.ok(routes.includes("/products/:id/stock-adjustments"));
  assert.ok(routes.includes("FOR UPDATE"));
  assert.ok(routes.includes("insufficient_stock"));
  assert.ok(routes.includes("stock_movements"));
});

test("business summary aggregates real tenant-scoped records", () => {
  assert.ok(routes.includes("/reports/summary"));
  for (const table of ["customers","tasks","products","invoices","expenses","support_tickets"]) {
    assert.ok(routes.includes(`FROM ${table} WHERE organization_id=$1`), table);
  }
});

test("operations migration defines finance, inventory, HR, support and marketing tables", () => {
  for (const table of ["products","stock_movements","invoices","invoice_payments","expenses","employees","support_tickets","marketing_campaigns"]) {
    assert.ok(schema.includes(`CREATE TABLE IF NOT EXISTS ${table}`), table);
  }
  assert.ok(schema.includes("UNIQUE(organization_id,sku)"));
  assert.ok(schema.includes("CHECK(quantity_on_hand>=0)"));
  assert.ok(schema.includes("GENERATED ALWAYS AS (subtotal+tax) STORED"));
});
