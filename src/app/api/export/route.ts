import { session } from "@/lib/auth";

export async function GET() {
  const { db, user } = await session();
  const tables = ["tasks", "events", "reminders", "notifications"] as const;
  const rows = await Promise.all(tables.map((t) => db.from(t).select("*")));
  const out = { email: user.email, ...Object.fromEntries(tables.map((t, i) => [t, rows[i].data])) };
  return new Response(JSON.stringify(out, null, 2), { headers: { "Content-Type": "application/json", "Content-Disposition": 'attachment; filename="nexora-donnees.json"', "Cache-Control": "no-store" } });
}
