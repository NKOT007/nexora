// Applique les migrations, crée le compte admin et programme les rappels (au déploiement de production).
import { readFileSync, readdirSync } from "node:fs";
import pg from "pg";
import { createClient } from "@supabase/supabase-js";

const { VERCEL_ENV, POSTGRES_URL_NON_POOLING, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_EMAIL, ADMIN_PASS, CRON_SECRET, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
const APP_URL = process.env.APP_URL || (VERCEL_PROJECT_PRODUCTION_URL && `https://${VERCEL_PROJECT_PRODUCTION_URL}`);
if (VERCEL_ENV !== "production" || !POSTGRES_URL_NON_POOLING) { console.log("Migration ignorée (hors production ou sans base)."); process.exit(0); }

const url = new URL(POSTGRES_URL_NON_POOLING);
url.searchParams.delete("sslmode");
const db = new pg.Client({ connectionString: url.toString(), ssl: { rejectUnauthorized: false } });
await db.connect();
await db.query("create table if not exists public.nx_migrations (name text primary key, at timestamptz default now()); alter table public.nx_migrations enable row level security;");
for (const name of readdirSync("supabase/migrations").sort()) {
  if ((await db.query("select 1 from public.nx_migrations where name = $1", [name])).rowCount) continue;
  await db.query("begin");
  try {
    await db.query(readFileSync(`supabase/migrations/${name}`, "utf8"));
    await db.query("insert into public.nx_migrations (name) values ($1)", [name]);
    await db.query("commit");
    console.log("Migration appliquée :", name);
  } catch (e) { await db.query("rollback"); throw e; }
}
if (CRON_SECRET && APP_URL) {
  await db.query("create extension if not exists pg_cron; create extension if not exists pg_net;");
  const lit = (s) => "'" + s.replaceAll("'", "''") + "'";
  const job = `select net.http_get(url := ${lit(APP_URL + "/api/cron/reminders")}, headers := jsonb_build_object('Authorization', ${lit("Bearer " + CRON_SECRET)}))`;
  await db.query("select cron.schedule('nexora-rappels', '* * * * *', $1)", [job]);
  console.log("Rappels programmés chaque minute.");
}
await db.end();
if (ADMIN_EMAIL && ADMIN_PASS) {
  const admin = createClient(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  const { error } = await admin.auth.admin.createUser({ email: ADMIN_EMAIL, password: ADMIN_PASS, email_confirm: true, app_metadata: { role: "admin" }, user_metadata: { display_name: "Administrateur" } });
  console.log(error ? "Compte admin : " + error.message : "Compte admin créé.");
}
