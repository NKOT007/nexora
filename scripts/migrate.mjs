// Crée les tables et le compte administrateur au déploiement de production.
import { readFileSync, readdirSync } from "node:fs";
import pg from "pg";
import { hashPassword } from "../src/lib/password.mjs";

const { VERCEL_ENV, DATABASE_URL_UNPOOLED, DATABASE_URL, ADMIN_EMAIL, ADMIN_PASS } = process.env;
const url = DATABASE_URL_UNPOOLED || DATABASE_URL;
if (VERCEL_ENV !== "production" || !url) { console.log("Migration ignorée (hors production ou sans base)."); process.exit(0); }
const db = new pg.Client({ connectionString: url });
await db.connect();
await db.query("create table if not exists nx_migrations (name text primary key, at timestamptz default now())");
for (const name of readdirSync("migrations").sort()) {
  if ((await db.query("select 1 from nx_migrations where name = $1", [name])).rowCount) continue;
  await db.query("begin");
  try {
    await db.query(readFileSync(`migrations/${name}`, "utf8"));
    await db.query("insert into nx_migrations (name) values ($1)", [name]);
    await db.query("commit");
    console.log("Migration appliquée :", name);
  } catch (e) { await db.query("rollback"); throw e; }
}
if (ADMIN_EMAIL && ADMIN_PASS) {
  await db.query("insert into nx_users (email, name, password_hash, role) values ($1, 'Administrateur', $2, 'admin') on conflict (email) do nothing", [ADMIN_EMAIL.toLowerCase(), hashPassword(ADMIN_PASS)]);
}
await db.end();
