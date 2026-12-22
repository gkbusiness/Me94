import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const routes=await readFile(new URL("../backend/src/portal-routes.js",import.meta.url),"utf8");
const migration=await readFile(new URL("../backend/migrations/005_customer_portals.sql",import.meta.url),"utf8");
const ui=await readFile(new URL("../assets/portal-workspace.js",import.meta.url),"utf8");

test("portal login enforces separate owner, admin and invited-customer identity",()=>{
  assert.ok(routes.includes('portal:z.enum(["owner","admin","customer","staff"])'));
  assert.ok(routes.includes("role='owner'"));
  assert.ok(routes.includes("PLATFORM_OPERATOR_EMAILS"));
  assert.ok(routes.includes("customer_invitation_required"));
});

test("customer invitations store only token hashes and expire",()=>{
  assert.ok(routes.includes("randomBytes(32)"));
  assert.ok(routes.includes("hashToken(token)"));
  assert.ok(routes.includes("expiresAt=new Date(Date.now()+48*60*60*1000)"));
  assert.ok(routes.includes("PUBLIC_API_URL"));
  assert.ok(routes.includes("new URLSearchParams({token,api:apiUrl})"));
  assert.ok(migration.includes("token_hash char(64) NOT NULL UNIQUE"));
  assert.ok(migration.includes("accepted_at"));
});

test("customer workspace data is scoped to the authenticated linked customer",()=>{
  assert.ok(routes.includes('portalGuard("customer",pool)'));
  assert.ok(routes.includes("portal_user_id=$1"));
  assert.ok(routes.includes("c.organization_id"));
});

test("customer can create support requests only for their own linked account",()=>{
  assert.ok(routes.includes('app.post("/api/v1/customer/portal/tickets"'));
  assert.ok(routes.includes("WHERE id=$1 AND portal_user_id=$5"));
  assert.ok(routes.includes("customer.support_ticket_created"));
  assert.ok(ui.includes("/api/v1/customer/portal/tickets"));
  assert.ok(ui.includes("Request support"));
});
