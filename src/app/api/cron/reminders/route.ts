import { sendDueReminders } from "@/lib/reminders";

export const dynamic = "force-dynamic";
// Sans secret : l'appel ne renvoie aucune donnée et ne fait qu'envoyer les rappels déjà échus, une seule fois.
export async function GET() {
  await sendDueReminders();
  return Response.json({ ok: true });
}
