import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const routes = await readFile(new URL("../backend/src/business-routes.js", import.meta.url), "utf8");
const schema = await readFile(new URL("../backend/migrations/002_business_data.sql", import.meta.url), "utf8");
const server = await readFile(new URL("../backend/src/server.js", import.meta.url), "utf8");

test("CRM, projects and tasks expose expected API routes", () => {
  for (const route of [
    'app.get("/api/v1/organizations/:organizationId/customers"',
    'app.post("/api/v1/organizations/:organizationId/customers"',
    'app.patch("/api/v1/organizations/:organizationId/customers/:id"',
    'app.delete("/api/v1/organizations/:organizationId/customers/:id"',
    'app.get("/api/v1/organizations/:organizationId/projects"',
    'app.post("/api/v1/organizations/:organizationId/projects"',
    'app.patch("/api/v1/organizations/:organizationId/projects/:id"',
    'app.get("/api/v1/organizations/:organizationId/tasks"',
    'app.post("/api/v1/organizations/:organizationId/tasks"',
    'app.patch("/api/v1/organizations/:organizationId/tasks/:id"',
    'app.delete("/api/v1/organizations/:organizationId/tasks/:id"'
  ]) assert.ok(routes.includes(route), route);
});

test("business data routes require authentication and organization membership", () => {
  assert.ok(routes.includes("const guard = [requireAuth, requireMembership]"));
  assert.ok(routes.includes("req.organizationId"));
  assert.ok(server.includes("registerBusinessRoutes(app, { pool, requireAuth, requireMembership })"));
});

test("business schema constrains tenant references and workflow states", () => {
  for (const table of ["customers", "projects", "tasks", "leads"]) {
    assert.ok(schema.includes(`CREATE TABLE IF NOT EXISTS ${table}`), table);
  }
  assert.ok(schema.includes("FOREIGN KEY (project_id, organization_id)"));
  assert.ok(schema.includes("FOREIGN KEY (customer_id, organization_id)"));
  assert.ok(schema.includes("CHECK (status IN ('open','in_progress','blocked','done','cancelled'))"));
});

test("mutations append tenant audit events", () => {
  assert.ok(routes.includes("INSERT INTO audit_events"));
  assert.ok(routes.includes("customer.created"));
  assert.ok(routes.includes("project.created"));
  assert.ok(routes.includes("task.created"));
});

test("migration runner discovers and applies ordered SQL migrations", async () => {
  const runner = await readFile(new URL("../backend/src/migrate.js", import.meta.url), "utf8");
  assert.ok(runner.includes("readdir(directory)"));
  assert.ok(runner.includes(".sort()"));
  assert.ok(runner.includes("schema_migrations"));
});
