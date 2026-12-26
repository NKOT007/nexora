"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";
import { session } from "@/lib/auth";
import { fromInput } from "@/lib/date";

const back = (path: string, message: string): never => redirect(`${path}?m=${encodeURIComponent(message)}`);
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const title = z.string().min(1, "Le titre est obligatoire.").max(180, "Titre trop long (180 caractères).");
const id = z.uuid();
const when = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);

async function limited(name: string, max: number, minutes: number) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "?";
  const a = adminClient(), key = `${name}|${ip}`, since = new Date(Date.now() - minutes * 60000).toISOString();
  const { count } = await a.from("nx_attempts").select("*", { count: "exact", head: true }).eq("key", key).gt("at", since);
  if ((count ?? 0) >= max) return true;
  await a.from("nx_attempts").insert({ key });
  return false;
}

export async function signIn(f: FormData) {
  if (await limited("login", 10, 15)) back("/connexion", "Trop d'essais. Réessayez dans 15 minutes.");
  const db = await createClient();
  const { error } = await db.auth.signInWithPassword({ email: text(f, "email"), password: String(f.get("password") ?? "") });
  if (error) back("/connexion", "E-mail ou mot de passe incorrect.");
  redirect("/app");
}

export async function signUp(f: FormData) {
  if (text(f, "site")) redirect("/"); // champ piège anti-robots
  const p = z.object({ name: z.string().min(2).max(60), email: z.email().max(150), password: z.string().min(8).max(72) })
    .safeParse({ name: text(f, "name"), email: text(f, "email"), password: String(f.get("password") ?? "") });
  if (!p.success || !f.get("privacy")) return back("/inscription", "Vérifiez le nom, l'e-mail, le mot de passe (8 caractères) et la case de confidentialité.");
  if (await limited("signup", 5, 60)) back("/inscription", "Trop d'inscriptions depuis cette connexion. Réessayez plus tard.");
  const { error } = await adminClient().auth.admin.createUser({ email: p.data.email, password: p.data.password, email_confirm: true, user_metadata: { display_name: p.data.name } });
  if (error) back("/inscription", "Inscription impossible avec cette adresse.");
  const db = await createClient();
  await db.auth.signInWithPassword({ email: p.data.email, password: p.data.password });
  redirect("/app");
}

export async function signOut() {
  const db = await createClient();
  await db.auth.signOut();
  redirect("/");
}

async function remind(user_id: string, ref: { task_id?: string; event_id?: string }, label: string, at: Date) {
  if (at.getTime() <= Date.now()) return;
  const { db } = await session();
  await db.from("reminders").insert({ user_id, title: label, remind_at: at.toISOString(), ...ref });
}

export async function addTask(f: FormData) {
  const { db, user } = await session();
  const t = title.safeParse(text(f, "title"));
  if (!t.success) return back("/app/taches", t.error.issues[0].message);
  const due = when.safeParse(text(f, "due"));
  const priority = z.enum(["low", "normal", "high", "urgent"]).catch("normal").parse(text(f, "priority"));
  const due_at = due.success ? fromInput(due.data) : null;
  const { data, error } = await db.from("tasks").insert({ user_id: user.id, title: t.data, priority, due_at: due_at?.toISOString() ?? null }).select("id").single();
  if (error) back("/app/taches", "Enregistrement impossible.");
  if (due_at && data) await remind(user.id, { task_id: data.id }, t.data, due_at);
  revalidatePath("/app", "layout");
}

export async function toggleTask(f: FormData) {
  const { db } = await session();
  const done = text(f, "status") !== "done", key = id.parse(text(f, "id"));
  await db.from("tasks").update({ status: done ? "done" : "todo", completed_at: done ? new Date().toISOString() : null }).eq("id", key);
  if (done) await db.from("reminders").update({ status: "cancelled" }).eq("task_id", key).eq("status", "scheduled");
  revalidatePath("/app", "layout");
}

export async function addEvent(f: FormData) {
  const { db, user } = await session();
  const t = title.safeParse(text(f, "title")), s = when.safeParse(text(f, "start"));
  if (!t.success || !s.success) return back("/app/calendrier", "Indiquez un titre et une date.");
  const start = fromInput(s.data);
  const { data, error } = await db.from("events").insert({ user_id: user.id, title: t.data, starts_at: start.toISOString(), place: text(f, "place").slice(0, 200) || null }).select("id").single();
  if (error) back("/app/calendrier", "Enregistrement impossible.");
  const before = z.coerce.number().int().min(0).max(1440).catch(30).parse(text(f, "before"));
  if (data) await remind(user.id, { event_id: data.id }, t.data, new Date(start.getTime() - before * 60000));
  revalidatePath("/app", "layout");
}

export async function remove(f: FormData) {
  const { db } = await session();
  const table = z.enum(["tasks", "events", "notifications"]).parse(text(f, "table"));
  await db.from(table).delete().eq("id", id.parse(text(f, "id")));
  revalidatePath("/app", "layout");
}

export async function readAll() {
  const { db } = await session();
  await db.from("notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);
  revalidatePath("/app", "layout");
}

export async function changePassword(f: FormData) {
  const { db } = await session();
  const password = String(f.get("password") ?? "");
  if (password.length < 8 || password.length > 72) back("/app/reglages", "8 caractères minimum.");
  const { error } = await db.auth.updateUser({ password });
  back("/app/reglages", error ? "Changement refusé : choisissez un autre mot de passe." : "Mot de passe changé.");
}

export async function deleteAccount(f: FormData) {
  const { db, user, isAdmin } = await session();
  if (isAdmin || text(f, "confirm") !== "SUPPRIMER") back("/app/reglages", "Écrivez SUPPRIMER pour confirmer (impossible pour l'administrateur).");
  await db.auth.signOut();
  await adminClient().auth.admin.deleteUser(user.id);
  redirect("/");
}

export async function setBlocked(f: FormData) {
  const { user, isAdmin } = await session();
  const target = id.parse(text(f, "id"));
  if (!isAdmin || target === user.id) redirect("/app");
  await adminClient().auth.admin.updateUserById(target, { ban_duration: text(f, "block") === "1" ? "876000h" : "none" });
  revalidatePath("/app/admin");
}

export async function savePush(sub: { endpoint: string; keys: { p256dh: string; auth: string } }) {
  const { user } = await session();
  const p = z.object({ endpoint: z.url().max(1000), keys: z.object({ p256dh: z.string().max(200), auth: z.string().max(100) }) }).parse(sub);
  const host = new URL(p.endpoint);
  // Seuls les services de notification connus sont acceptés
  if (host.protocol !== "https:" || !/(^|\.)(googleapis\.com|mozilla\.com|windows\.com|apple\.com)$/.test(host.hostname)) throw new Error("Service inconnu");
  await adminClient().from("push_subscriptions").upsert({ endpoint: p.endpoint, user_id: user.id, p256dh: p.keys.p256dh, auth: p.keys.auth });
}
