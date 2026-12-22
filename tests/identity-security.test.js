import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read=path=>readFile(new URL("../"+path,import.meta.url),"utf8");
const [server,portal,identity,migration,email,limiter,owner,customer,staff,staffUi,sw,pkg]=await Promise.all([
  read("backend/src/server.js"),read("backend/src/portal-routes.js"),read("backend/src/identity-routes.js"),
  read("backend/migrations/006_identity_security.sql"),read("backend/src/email.js"),read("backend/src/rate-limit.js"),
  read("owner-sign-in.html"),read("customer-sign-in.html"),read("staff-sign-in.html"),
  read("assets/staff-workspace.js"),read("service-worker.js"),read("package.json")
]);

test("public registration is customer-only and Owner provisioning is controlled",()=>{
  assert.ok(server.includes("public_owner_registration_disabled"));
  assert.ok(server.includes("registerIdentityRoutes(app"));
  assert.equal(owner.includes("data-toggle-register"),false);
  assert.equal(owner.includes("Create a new owner workspace"),false);
  assert.ok(pkg.scripts["provision:identity"].includes("provision-user.js"));
});

test("customer signup requires verified email and never creates an organization or membership",()=>{
  assert.ok(identity.includes('app.post("/api/v1/auth/customer-register"'));
  assert.ok(identity.includes("purpose='verify_email'"));
  assert.ok(identity.includes("email_delivery_not_configured"));
  assert.ok(customer.includes("data-toggle-register"));
  assert.ok(portal.includes("customer_invitation_required"));
  assert.ok(portal.includes("email_verified_at"));
});

test("verification and password reset use hashed, expiring, single-use tokens",()=>{
  assert.ok(migration.includes("auth_action_tokens"));
  assert.ok(migration.includes("token_hash char(64) NOT NULL UNIQUE"));
  assert.ok(identity.includes("hashAuthToken(parsed.data.token)"));
  assert.ok(identity.includes("FOR UPDATE"));
  assert.ok(identity.includes("password_reset"));
  assert.ok(identity.includes("DELETE FROM user_sessions WHERE sess->>'userId'"));
  assert.ok(email.includes("randomBytes(32)"));
});

test("staff invitations are expiring, single-use and permission scoped",()=>{
  assert.ok(migration.includes("staff_invitations"));
  assert.ok(migration.includes("staff_permissions jsonb"));
  assert.ok(identity.includes("staff-activate"));
  assert.ok(identity.includes("role='member'"));
  assert.ok(identity.includes("assigned_to=$2"));
  assert.ok(identity.includes("assigned_to=$4"));
  assert.ok(identity.includes("tasks.update_status"));
  assert.ok(staff.includes('data-portal="staff"'));
  assert.ok(staffUi.includes('api("/api/v1/staff/portal")'));
});

test("auth attempts are rate limited in shared PostgreSQL storage",()=>{
  assert.ok(migration.includes("auth_rate_limits"));
  assert.ok(limiter.includes("ON CONFLICT(key_hash,window_start)"));
  assert.ok(server.includes("createPostgresAuthLimiter"));
  assert.ok(limiter.includes("Retry-After"));
});

test("authentication pages and scripts are included in the static app cache and syntax checks",()=>{
  for(const file of ["staff-sign-in.html","staff-activate.html","staff-workspace.html","verify-email.html","forgot-password.html","reset-password.html","assets/auth-action.js","assets/staff-workspace.js"])assert.ok(sw.includes(file),file+" missing from app shell");
  assert.ok(sw.includes("businessos-shell-v87"));
  assert.ok(pkg.scripts.check.includes("identity-routes.js"));
  assert.ok(pkg.scripts.check.includes("auth-action.js"));
});

test("email links point to configured app and API origins without exposing secrets",()=>{
  assert.ok(email.includes("PUBLIC_API_URL"));
  assert.ok(email.includes("RESEND_API_KEY"));
  assert.ok(email.includes('"Authorization":"Bearer "+apiKey'));
  assert.equal(email.includes("console.log(apiKey"),false);
});
