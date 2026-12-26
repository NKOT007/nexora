import { session } from "@/lib/auth";
import { q } from "@/lib/db";

export async function GET() {
  const { user } = await session();
  const tables = ["tasks", "events", "reminders", "notifications"] as const;
  const rows = await Promise.all(tables.map((t) => q(`select * from ${t} where user_id = $1`, [user.id])));
  const out = { email: user.email, nom: user.name, ...Object.fromEntries(tables.map((t, i) => [t, rows[i]])) };
  return new Response(JSON.stringify(out, null, 2), { headers: { "Content-Type": "application/json", "Content-Disposition": 'attachment; filename="nexora-donnees.json"', "Cache-Control": "no-store" } });
}
