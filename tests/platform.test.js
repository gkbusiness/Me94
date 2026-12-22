import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const server = await readFile(new URL("../backend/src/server.js", import.meta.url), "utf8");
const schema = await readFile(new URL("../backend/migrations/001_platform_core.sql", import.meta.url), "utf8");
const identity = await readFile(new URL("../backend/src/identity-routes.js", import.meta.url), "utf8");
const provision = await readFile(new URL("../backend/src/provision-user.js", import.meta.url), "utf8");

test("API uses Argon2id and server-side PostgreSQL sessions", () => {
  assert.ok(identity.includes("argon2.hash(password,{type:argon2.argon2id})"));
  assert.ok(provision.includes("argon2.hash(password,{type:argon2.argon2id})"));
  assert.match(server, /new PgStore\(\{ pool, tableName: "user_sessions", createTableIfMissing: false \}\)/);
  assert.match(server, /httpOnly: true/);
  assert.match(server, /sameSite: process\.env\.COOKIE_SAME_SITE/);
});

test("cookie mutations enforce the configured frontend origin", () => {
  assert.match(server, /req\.get\("origin"\) !== APP_ORIGIN/);
});

test("tenant membership is checked before organization member reads", () => {
  assert.match(server, /WHERE organization_id = \$1 AND user_id = \$2/);
  assert.match(server, /requireAuth, requireMembership/);
  assert.match(schema, /PRIMARY KEY \(organization_id, user_id\)/);
});

test("database schema constrains roles and stores audit events and sessions", () => {
  assert.match(schema, /role IN \('owner', 'admin', 'member'\)/);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS audit_events/);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS user_sessions/);
});
