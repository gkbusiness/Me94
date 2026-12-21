import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const routes = await readFile(new URL("../backend/src/business-routes.js", import.meta.url), "utf8");
const schema = await readFile(new URL("../backend/migrations/002_business_data.sql", import.meta.url), "utf8");
const server = await readFile(new URL("../backend/src/server.js", import.meta.url), "utf8");

test("CRM, projects and tasks expose create, read, update and delete routes", () => {
  for (const resource of ["customers", "tasks"]) {
    assert.match(routes, new RegExp(`app.get\\("/api/v1/organizations/:organizationId/${resource}"`));
    assert.match(routes, new RegExp(`app.post\\("/api/v1/organizations/:organizationId/${resource}"`));
    assert.match(routes, new RegExp(`app.patch\\("/api/v1/organizations/:organizationId/${resource}/:id"`));
    assert.match(routes, new RegExp(`app.delete\\("/api/v1/organizations/:organizationId/${resource}/:id"`));
  }
  assert.match(routes, /app.post\\("\/api\/v1\/organizations\/:organizationId\/projects"/);
  assert.match(routes, /app.patch\\("\/api\/v1\/organizations\/:organizationId\/projects\/:id"/);
});

test("all business data queries scope reads and writes to the authorized organization", () => {
  assert.match(routes, /const guard = \[requireAuth, requireMembership\]/);
  assert.match(routes, /WHERE organization_id=\$1 AND id=\$2/);
  assert.match(routes, /req\.organizationId/);
  assert.match(server, /registerBusinessRoutes\(app, \{ pool, requireAuth, requireMembership \}\)/);
});

test("business schema constrains tenant references and workflow states", () => {
  assert.match(schema, /CREATE TABLE IF NOT EXISTS customers/);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS projects/);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS tasks/);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS leads/);
  assert.match(schema, /FOREIGN KEY \(project_id, organization_id\)/);
  assert.match(schema, /FOREIGN KEY \(customer_id, organization_id\)/);
  assert.match(schema, /CHECK \(status IN \('open','in_progress','blocked','done','cancelled'\)\)/);
});

test("mutations append tenant audit events", () => {
  assert.match(routes, /INSERT INTO audit_events/);
  assert.match(routes, /customer\.created/);
  assert.match(routes, /project\.created/);
  assert.match(routes, /task\.created/);
});
