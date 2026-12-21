import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const server = await readFile(new URL("../backend/src/server.js", import.meta.url), "utf8");
const schema = await readFile(new URL("../backend/migrations/001_platform_core.sql", import.meta.url), "utf8");

test("API uses Argon2id and server-side PostgreSQL sessions", () => {
  assert.match(server, /argon2\.hash\(password, \{ type: argon2\.argon2id \}\)/);
  assert.match(server, /new PgStore\(\{ pool, tableName: "user_sessions", createTableIfMissing: false \}\)/);
  assert.match(server, /httpOnly: true/);
  assert.match(server, /sameSite: "lax"/);
});

test("tenant membership is checked on organization-scoped route", () => {
  assert.match(server, /WHERE organization_id = \$1 AND user_id = \$2/);
  assert.match(server, /requireAuth, requireMembership/);
  assert.match(schema, /PRIMARY KEY \(organization_id, user_id\)/);
});

test("database schema constrains membership roles and stores audit events", () => {
  assert.match(schema, /role IN \('owner', 'admin', 'member'\)/);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS audit_events/);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS user_sessions/);
});
