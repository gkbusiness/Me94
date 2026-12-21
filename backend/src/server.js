import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import argon2 from "argon2";
import pg from "pg";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { registerBusinessRoutes } from "./business-routes.js";
import { registerWebsiteOrderRoutes, registerRazorpayWebhook } from "./website-orders.js";

const { Pool } = pg;
const app = express();
const REPOSITORY_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined
});
const PORT = Number(process.env.PORT || 4000);
const APP_ORIGIN = process.env.APP_ORIGIN || "http://localhost:5173";
const SESSION_SECRET = process.env.SESSION_SECRET;
const isProduction = process.env.NODE_ENV === "production";

if (!SESSION_SECRET || SESSION_SECRET.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters.");
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");

app.disable("x-powered-by");
app.set("trust proxy", process.env.TRUST_PROXY === "true" ? 1 : false);
app.use(helmet({contentSecurityPolicy:{directives:{
"script-src":["'self'","https://checkout.razorpay.com"],
"style-src":["'self'","'unsafe-inline'","https://fonts.googleapis.com"],
"font-src":["'self'","https://fonts.gstatic.com","data:"],
"img-src":["'self'","data:","blob:","https://images.unsplash.com","https://plus.unsplash.com"],
"frame-src":["'self'","https://checkout.razorpay.com","https://api.razorpay.com"],
"connect-src":["'self'","https://api.razorpay.com"],
"form-action":["'self'","https://checkout.razorpay.com","https://api.razorpay.com"]
}}}));
app.use(cors({
  origin: APP_ORIGIN,
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));
// Verify payment webhook signatures against the original request bytes.
registerRazorpayWebhook(app, { pool });
app.use(express.json({ limit: "16kb" }));

const PgStore = connectPgSimple(session);
app.use(session({
  name: "businessos.sid",
  store: new PgStore({ pool, tableName: "user_sessions", createTableIfMissing: false }),
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: isProduction,
    sameSite: process.env.COOKIE_SAME_SITE || "lax",
    maxAge: 12 * 60 * 60 * 1000
  }
}));

// Cookie-authenticated mutations must carry the configured frontend Origin.
app.use((req, res, next) => {
  if (["POST", "PATCH", "PUT", "DELETE"].includes(req.method)) {
    if (req.get("origin") !== APP_ORIGIN) return res.status(403).json({ error: "origin_not_allowed" });
  }
  next();
});

const limitAuth = rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: "draft-8", legacyHeaders: false });
const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
  organizationName: z.string().trim().min(2).max(120)
});
const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128)
});

function requireAuth(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: "authentication_required" });
  next();
}

async function requireMembership(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT role FROM organization_memberships WHERE organization_id = $1 AND user_id = $2",
      [req.params.organizationId, req.session.userId]
    );
    if (!result.rowCount) return res.status(404).json({ error: "organization_not_found" });
    req.organizationId = req.params.organizationId;
    req.organizationRole = result.rows[0].role;
    next();
  } catch (error) { next(error); }
}

registerBusinessRoutes(app, { pool, requireAuth, requireMembership });
registerWebsiteOrderRoutes(app, { pool, requireAuth, requireMembership });
// Serve the product UI and API from one origin in production.
app.use("/assets", express.static(path.join(REPOSITORY_ROOT, "assets"), {
  fallthrough: false,
  maxAge: isProduction ? "1h" : 0,
  setHeaders(res) { res.setHeader("X-Content-Type-Options", "nosniff"); }
}));
app.get("/", (_req, res) => res.sendFile(path.join(REPOSITORY_ROOT, "index.html")));
app.get("/app.html", (_req, res) => res.sendFile(path.join(REPOSITORY_ROOT, "app.html")));
app.get("/manifest.webmanifest", (_req, res) => res.sendFile(path.join(REPOSITORY_ROOT, "manifest.webmanifest")));
app.get("/service-worker.js", (_req, res) => {
  res.setHeader("Service-Worker-Allowed", "/");
  res.sendFile(path.join(REPOSITORY_ROOT, "service-worker.js"));
});


app.get("/health", async (_req, res, next) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok" });
  } catch (error) { next(error); }
});

app.post("/api/v1/auth/register", limitAuth, async (req, res, next) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid_input" });

  const { name, email, password, organizationName } = parsed.data;
  let passwordHash;
  try {
    passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  } catch (error) { return next(error); }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const user = await client.query(
      "INSERT INTO users (full_name, email_normalized, password_hash) VALUES ($1, $2, $3) RETURNING id, full_name, email_normalized",
      [name, email.toLowerCase(), passwordHash]
    );
    const organization = await client.query(
      "INSERT INTO organizations (name, created_by) VALUES ($1, $2) RETURNING id, name",
      [organizationName, user.rows[0].id]
    );
    await client.query(
      "INSERT INTO organization_memberships (organization_id, user_id, role) VALUES ($1, $2, 'owner')",
      [organization.rows[0].id, user.rows[0].id]
    );
    await client.query(
      "INSERT INTO audit_events (organization_id, actor_user_id, action, entity_type) VALUES ($1, $2, 'organization.created', 'organization')",
      [organization.rows[0].id, user.rows[0].id]
    );
    await client.query("COMMIT");

    req.session.regenerate((sessionError) => {
      if (sessionError) return next(sessionError);
      req.session.userId = user.rows[0].id;
      req.session.save((saveError) => {
        if (saveError) return next(saveError);
        res.status(201).json({
          user: { id: user.rows[0].id, name: user.rows[0].full_name, email: user.rows[0].email_normalized },
          organization: organization.rows[0]
        });
      });
    });
  } catch (error) {
    await client.query("ROLLBACK");
    if (error.code === "23505") return res.status(409).json({ error: "email_already_registered" });
    next(error);
  } finally {
    client.release();
  }
});

app.post("/api/v1/auth/login", limitAuth, async (req, res, next) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid_input" });
  try {
    const result = await pool.query(
      "SELECT id, full_name, email_normalized, password_hash, is_active FROM users WHERE email_normalized = $1",
      [parsed.data.email.toLowerCase()]
    );
    const user = result.rows[0];
    const valid = user && user.is_active && await argon2.verify(user.password_hash, parsed.data.password);
    if (!valid) return res.status(401).json({ error: "invalid_credentials" });
    req.session.regenerate((error) => {
      if (error) return next(error);
      req.session.userId = user.id;
      req.session.save((saveError) => {
        if (saveError) return next(saveError);
        res.json({ user: { id: user.id, name: user.full_name, email: user.email_normalized } });
      });
    });
  } catch (error) { next(error); }
});


app.post("/api/v1/auth/portal-login", limitAuth, async (req, res, next) => {
  const parsed = loginSchema.extend({ portal: z.enum(["owner", "admin", "customer"]) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid_input" });
  const { email, password, portal } = parsed.data;
  try {
    const result = await pool.query(
      "SELECT id, full_name, email_normalized, password_hash, is_active FROM users WHERE email_normalized = $1",
      [email.toLowerCase()]
    );
    const user = result.rows[0];
    const valid = user && user.is_active && await argon2.verify(user.password_hash, password);
    if (!valid) return res.status(401).json({ error: "invalid_credentials" });

    if (portal === "customer") {
      return res.status(503).json({ error: "customer_portal_not_configured" });
    }
    if (portal === "owner") {
      const membership = await pool.query(
        "SELECT 1 FROM organization_memberships WHERE user_id=$1 AND role='owner' LIMIT 1",
        [user.id]
      );
      if (!membership.rowCount) return res.status(403).json({ error: "owner_portal_required" });
    }
    if (portal === "admin") {
      const allowlist = new Set((process.env.PLATFORM_OPERATOR_EMAILS || "").split(",").map(value => value.trim().toLowerCase()).filter(Boolean));
      if (!allowlist.size) return res.status(503).json({ error: "platform_operator_access_not_configured" });
      if (!allowlist.has(user.email_normalized)) return res.status(403).json({ error: "platform_operator_required" });
    }

    req.session.regenerate((error) => {
      if (error) return next(error);
      req.session.userId = user.id;
      req.session.portal = portal;
      req.session.save((saveError) => {
        if (saveError) return next(saveError);
        res.json({ user: { id: user.id, name: user.full_name, email: user.email_normalized }, portal });
      });
    });
  } catch (error) { next(error); }
});

app.post("/api/v1/auth/logout", requireAuth, (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("businessos.sid", {
      httpOnly: true,
      sameSite: process.env.COOKIE_SAME_SITE || "lax",
      secure: isProduction
    });
    res.status(204).end();
  });
});

app.get("/api/v1/me", requireAuth, async (req, res, next) => {
  try {
    const user = await pool.query(
      "SELECT id, full_name, email_normalized FROM users WHERE id = $1 AND is_active = true",
      [req.session.userId]
    );
    if (!user.rowCount) return res.status(401).json({ error: "authentication_required" });
    const organizations = await pool.query(
      "SELECT o.id, o.name, m.role FROM organizations o JOIN organization_memberships m ON m.organization_id = o.id WHERE m.user_id = $1 ORDER BY o.created_at",
      [req.session.userId]
    );
    res.json({
      user: { id: user.rows[0].id, name: user.rows[0].full_name, email: user.rows[0].email_normalized },
      organizations: organizations.rows
    });
  } catch (error) { next(error); }
});

app.get("/api/v1/organizations/:organizationId/members", requireAuth, requireMembership, async (req, res, next) => {
  try {
    const members = await pool.query(
      "SELECT u.id, u.full_name AS name, u.email_normalized AS email, m.role, m.created_at AS joined_at FROM organization_memberships m JOIN users u ON u.id = m.user_id WHERE m.organization_id = $1 ORDER BY m.created_at",
      [req.organizationId]
    );
    res.json({ members: members.rows });
  } catch (error) { next(error); }
});

app.use((error, _req, res, _next) => {
  console.error("BusinessOS API request failed", { name: error?.name, code: error?.code });
  res.status(500).json({ error: "internal_server_error" });
});

const server = app.listen(PORT, () => console.log("BusinessOS API listening on port " + PORT));
async function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
