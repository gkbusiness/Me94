import "dotenv/config";
import { readFile } from "node:fs/promises";
import pg from "pg";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined
});
try {
  const sql = await readFile(new URL("../migrations/001_platform_core.sql", import.meta.url), "utf8");
  await pool.query(sql);
  console.log("BusinessOS platform schema applied.");
} finally {
  await pool.end();
}
