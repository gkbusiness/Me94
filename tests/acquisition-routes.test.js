import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const routes = await readFile(new URL("../backend/src/acquisition-routes.js", import.meta.url), "utf8");
const migration = await readFile(new URL("../backend/migrations/006_autonomous_acquisition.sql", import.meta.url), "utf8");
const server = await readFile(new URL("../backend/src/server.js", import.meta.url), "utf8");

test("acquisition API exposes tenant-guarded prospect and consent routes", () => {
  assert.ok(routes.includes('const guard = [requireAuth, requireMembership]'));
  assert.ok(routes.includes('app.get(base + "/prospects"'));
  assert.ok(routes.includes('app.post(base + "/prospects"'));
  assert.ok(routes.includes('app.patch(base + "/prospects/:id/qualification"'));
  assert.ok(routes.includes('app.post(base + "/prospects/:id/consents"'));
  assert.ok(server.includes("registerAcquisitionRoutes(app, { pool, requireAuth, requireMembership })"));
});

test("acquisition schema separates discovery from CRM and records consent evidence", () => {
  for (const table of ["acquisition_prospects","acquisition_consents","acquisition_suppressions","acquisition_activity_events"]) {
    assert.ok(migration.includes("CREATE TABLE IF NOT EXISTS " + table), table);
  }
  assert.ok(migration.includes("FOREIGN KEY (prospect_id, organization_id)"));
  assert.ok(migration.includes("qualification_score BETWEEN 0 AND 100"));
  assert.ok(migration.includes("consent_basis"));
});

test("prospect intake validates source channels and never sends outbound messages", () => {
  for (const channel of ["google_maps","instagram","facebook_page","facebook_group","linkedin","x","business_website"]) {
    assert.ok(routes.includes(channel), channel);
  }
  assert.ok(!routes.includes("sendMail"));
  assert.ok(!routes.includes("messages.send"));
});
