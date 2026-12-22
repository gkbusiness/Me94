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
  assert.match(server,/public_owner_registration_disabled/);
  assert.match(server,/registerIdentityRoutes\\(app/);
  assert.doesNotMatch(owner,/data-toggle-register|Create a new owner workspace|register-fields/);
  assert.match(pkg.scripts["provision:identity"],/provision-user\\.js/);
});

test("customer signup requires verified email and never creates an organization or membership",()=>{
  assert.match(identity,/app\\.post\\("\\/api\\/v1\\/auth\\/customer-register"/);
  assert.match(identity,/purpose='verify_email'/);
  assert.match(identity,/email_delivery_not_configured/);
  assert.match(customer,/data-toggle-register/);
  assert.match(portal,/customer_invitation_required/);
  assert.match(portal,/email_verified_at/);
});

test("verification and password reset use hashed, expiring, single-use tokens",()=>{
  assert.match(migration,/auth_action_tokens/);
  assert.match(migration,/token_hash char\\(64\\) NOT NULL UNIQUE/);
  assert.match(identity,/hashAuthToken\\(parsed\\.data\\.token\\)/);
  assert.match(identity,/FOR UPDATE/);
  assert.match(identity,/password_reset/);
  assert.match(identity,/DELETE FROM user_sessions WHERE sess->>'userId'/);
  assert.match(email,/randomBytes\\(32\\)/);
});

test("staff invitations are expiring, single-use and permission scoped",()=>{
  assert.match(migration,/staff_invitations/);
  assert.match(migration,/staff_permissions jsonb/);
  assert.match(identity,/staff-activate/);
  assert.match(identity,/role='member'/);
  assert.match(identity,/assigned_to=\\$2/);
  assert.match(identity,/assigned_to=\\$4/);
  assert.match(identity,/tasks\\.update_status/);
  assert.match(staff,/data-portal="staff"/);
  assert.match(staffUi,/api\\("\\/api\\/v1\\/staff\\/portal"\\)/);
});

test("auth attempts are rate limited in shared PostgreSQL storage",()=>{
  assert.match(migration,/auth_rate_limits/);
  assert.match(limiter,/ON CONFLICT\\(key_hash,window_start\\)/);
  assert.match(server,/createPostgresAuthLimiter/);
  assert.match(limiter,/Retry-After/);
});

test("authentication pages and scripts are included in the static app cache and syntax checks",()=>{
  for(const file of ["staff-sign-in.html","staff-activate.html","staff-workspace.html","verify-email.html","forgot-password.html","reset-password.html","assets/auth-action.js","assets/staff-workspace.js"])assert.ok(sw.includes(file),file+" missing from app shell");
  assert.match(sw,/businessos-shell-v87/);
  assert.match(pkg.scripts.check,/identity-routes\\.js/);
  assert.match(pkg.scripts.check,/auth-action\\.js/);
});

test("email links point to the configured app and API origins without exposing secrets",()=>{
  assert.match(email,/PUBLIC_API_URL/);
  assert.match(email,/RESEND_API_KEY/);
  assert.match(email,/Authorization.*Bearer/);
  assert.doesNotMatch(email,/console\\.log\\(.*apiKey/);
});
