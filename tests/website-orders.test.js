import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const routes=await readFile(new URL("../backend/src/website-orders.js",import.meta.url),"utf8");
const schema=await readFile(new URL("../backend/migrations/004_website_orders.sql",import.meta.url),"utf8");
const server=await readFile(new URL("../backend/src/server.js",import.meta.url),"utf8");

test("website order API provides tenant-scoped customer submission and tracking",()=>{
  for(const route of [
    'app.post("/api/v1/organizations/:organizationId/website-orders"',
    'app.get("/api/v1/organizations/:organizationId/website-orders"',
    'app.get("/api/v1/organizations/:organizationId/website-orders/:id"',
    'app.get("/api/v1/platform/website-orders"',
    'app.patch("/api/v1/platform/website-orders/:id"'
  ])assert.ok(routes.includes(route),route);
  assert.ok(routes.includes("created_by=$4"));
  assert.ok(routes.includes("organization_id=$2"));
});

test("customer cannot set quote amount or change order status in submission payload",()=>{
  assert.ok(routes.includes("const createSchema="));
  assert.ok(!routes.slice(routes.indexOf("const createSchema="),routes.indexOf("const operatorUpdate=")).includes("quoteAmount"));
  assert.ok(routes.includes("const operatorUpdate="));
  assert.ok(routes.includes("PLATFORM_OPERATOR_EMAILS"));
  assert.ok(routes.includes("platform_operator_required"));
});

test("order timeline, payment attempts and idempotent webhook storage are tenant linked",()=>{
  for(const table of ["website_orders","website_order_events","website_order_payment_attempts","payment_webhook_events"])assert.ok(schema.includes("CREATE TABLE IF NOT EXISTS "+table));
  assert.ok(schema.includes("FOREIGN KEY(order_id,organization_id) REFERENCES website_orders(id,organization_id)"));
  assert.ok(routes.includes("ON CONFLICT DO NOTHING"));
  assert.ok(routes.includes("payment.captured"));
});

test("Razorpay payments are server-created, signature-verified and captured-state checked",()=>{
  assert.ok(routes.includes("https://api.razorpay.com/v1/orders"));
  assert.ok(routes.includes("createHmac(\"sha256\",process.env.RAZORPAY_KEY_SECRET)"));
  assert.ok(routes.includes('payment.status!=="captured"'));
  assert.ok(routes.includes("RAZORPAY_WEBHOOK_SECRET"));
  assert.ok(routes.includes('express.raw({type:"application/json"'));
  assert.ok(server.includes("registerRazorpayWebhook(app, { pool })"));
  assert.ok(server.includes("registerWebsiteOrderRoutes(app, { pool, requireAuth, requireMembership })"));
});
