"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { q } from "@/lib/db";
import { closeSession, openSession, session, type User } from "@/lib/auth";
import { checkPassword, hashPassword } from "@/lib/password.mjs";
import { fromInput } from "@/lib/date";

const back = (path: string, message: string): never => redirect(`${path}?m=${encodeURIComponent(message)}`);
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const title = z.string().min(1, "Le titre est obligatoire.").max(180, "Titre trop long (180 caractères).");
const id = z.uuid();
const when = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
const fresh = () => revalidatePath("/app", "layout");

async function limited(name: string, max: number, minutes: number) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "?";
  const key = `${name}|${ip}`;
  await q("delete from nx_attempts where at < now() - interval '1 day'");
  const [{ n }] = await q("select count(*) as n from nx_attempts where key = $1 and at > now() - make_interval(mins => $2)", [key, minutes]);
  if (Number(n) >= max) return true;
  await q("insert into nx_attempts (key) values ($1)", [key]);
  return false;
}

export async function signIn(f: FormData) {
  if (await limited("login", 10, 15)) back("/connexion", "Trop d'essais. Réessayez dans 15 minutes.");
  const [u] = await q<User>("select * from nx_users where email = $1 and not blocked", [text(f, "email").toLowerCase()]);
  const password = String(f.get("password") ?? "").slice(0, 72);
  if (!u || !checkPassword(password, u.password_hash)) back("/connexion", "E-mail ou mot de passe incorrect.");
  await openSession(u.id);
  redirect("/app");
}

export async function signUp(f: FormData) {
  if (text(f, "site")) redirect("/"); // champ piège anti-robots
  const p = z.object({ name: z.string().min(2).max(60), email: z.email().max(150), password: z.string().min(8).max(72) })
    .safeParse({ name: text(f, "name"), email: text(f, "email").toLowerCase(), password: String(f.get("password") ?? "") });
  if (!p.success || !f.get("privacy")) return back("/inscription", "Vérifiez le nom, l'e-mail, le mot de passe (8 caractères) et la case de confidentialité.");
  if (await limited("signup", 5, 60)) back("/inscription", "Trop d'inscriptions depuis cette connexion. Réessayez plus tard.");
  const [u] = await q("insert into nx_users (email, name, password_hash) values ($1, $2, $3) on conflict (email) do nothing returning id", [p.data.email, p.data.name, hashPassword(p.data.password)]);
  if (!u) back("/inscription", "Inscription impossible avec cette adresse.");
  await openSession(u.id);
  redirect("/app");
}

export async function signOut() {
  await closeSession();
  redirect("/");
}

async function remind(userId: string, taskId: string | null, eventId: string | null, label: string, at: Date) {
  if (at.getTime() > Date.now()) await q("insert into reminders (user_id, task_id, event_id, title, remind_at) values ($1, $2, $3, $4, $5)", [userId, taskId, eventId, label, at]);
}

export async function addTask(f: FormData) {
  const { user } = await session();
  const t = title.safeParse(text(f, "title"));
  if (!t.success) return back("/app/taches", t.error.issues[0].message);
  const due = when.safeParse(text(f, "due"));
  const priority = z.enum(["low", "normal", "high", "urgent"]).catch("normal").parse(text(f, "priority"));
  const at = due.success ? fromInput(due.data) : null;
  if (at && Number.isNaN(at.getTime())) return back("/app/taches", "Date invalide.");
  const [row] = await q("insert into tasks (user_id, title, priority, due_at) values ($1, $2, $3, $4) returning id", [user.id, t.data, priority, at]);
  if (at) await remind(user.id, row.id, null, t.data, at);
  fresh();
}

export async function toggleTask(f: FormData) {
  const { user } = await session();
  const status = text(f, "status") === "done" ? "todo" : "done", key = id.parse(text(f, "id"));
  await q("update tasks set status = $1 where id = $2 and user_id = $3", [status, key, user.id]);
  if (status === "done") await q("update reminders set status = 'cancelled' where task_id = $1 and user_id = $2 and status = 'scheduled'", [key, user.id]);
  fresh();
}

export async function addEvent(f: FormData) {
  const { user } = await session();
  const t = title.safeParse(text(f, "title")), s = when.safeParse(text(f, "start"));
  if (!t.success || !s.success || Number.isNaN(fromInput(s.data).getTime())) return back("/app/calendrier", "Indiquez un titre et une date.");
  const start = fromInput(s.data);
  const [row] = await q("insert into events (user_id, title, starts_at, place) values ($1, $2, $3, $4) returning id", [user.id, t.data, start, text(f, "place").slice(0, 200) || null]);
  const before = z.coerce.number().int().min(0).max(1440).catch(30).parse(text(f, "before"));
  await remind(user.id, null, row.id, t.data, new Date(start.getTime() - before * 60000));
  fresh();
}

export async function remove(f: FormData) {
  const { user } = await session();
  const table = z.enum(["tasks", "events", "notifications"]).parse(text(f, "table")); // liste fermée de tables
  await q(`delete from ${table} where id = $1 and user_id = $2`, [id.parse(text(f, "id")), user.id]);
  fresh();
}

export async function readAll() {
  const { user } = await session();
  await q("update notifications set read_at = now() where user_id = $1 and read_at is null", [user.id]);
  fresh();
}

export async function changePassword(f: FormData) {
  const { user } = await session();
  const password = String(f.get("password") ?? "");
  if (password.length < 8 || password.length > 72) back("/app/reglages", "8 caractères minimum.");
  await q("update nx_users set password_hash = $1 where id = $2", [hashPassword(password), user.id]);
  await q("delete from nx_sessions where user_id = $1", [user.id]); // déconnecte les autres appareils
  await openSession(user.id);
  back("/app/reglages", "Mot de passe changé.");
}

export async function deleteAccount(f: FormData) {
  const { user, isAdmin } = await session();
  if (isAdmin || text(f, "confirm") !== "SUPPRIMER") back("/app/reglages", "Écrivez SUPPRIMER pour confirmer (impossible pour l'administrateur).");
  await closeSession();
  await q("delete from nx_users where id = $1", [user.id]);
  redirect("/");
}

export async function setBlocked(f: FormData) {
  const { user, isAdmin } = await session();
  const target = id.parse(text(f, "id"));
  if (!isAdmin || target === user.id) redirect("/app");
  await q("update nx_users set blocked = $1 where id = $2", [text(f, "block") === "1", target]);
  revalidatePath("/app/admin");
}

export async function savePush(sub: { endpoint: string; keys: { p256dh: string; auth: string } }) {
  const { user } = await session();
  const p = z.object({ endpoint: z.url().max(1000), keys: z.object({ p256dh: z.string().max(200), auth: z.string().max(100) }) }).parse(sub);
  const host = new URL(p.endpoint);
  // Seuls les services de notification connus sont acceptés
  if (host.protocol !== "https:" || !/(^|\.)(googleapis\.com|mozilla\.com|windows\.com|apple\.com)$/.test(host.hostname)) throw new Error("Service inconnu");
  await q("insert into push_subscriptions (endpoint, user_id, p256dh, auth) values ($1, $2, $3, $4) on conflict (endpoint) do update set user_id = $2, p256dh = $3, auth = $4", [p.endpoint, user.id, p.keys.p256dh, p.keys.auth]);
}
