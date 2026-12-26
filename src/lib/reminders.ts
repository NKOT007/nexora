import "server-only";
import * as webpush from "web-push";
import { q } from "@/lib/db";
import { fmt } from "@/lib/date";
import { siteUrl } from "@/lib/url";

/** Envoie les rappels arrivés à échéance. La mise à jour les réserve : chacun n'est envoyé qu'une fois. */
export async function sendDueReminders() {
  const due = await q<{ user_id: string; title: string; remind_at: string }>("update reminders set status = 'sent' where status = 'scheduled' and remind_at <= now() returning user_id, title, remind_at");
  if (!due.length) return 0;
  const push = process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY && siteUrl.startsWith("https");
  if (push) webpush.setVapidDetails(siteUrl, process.env.VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
  for (const r of due) {
    const body = `Rappel prévu le ${fmt(r.remind_at)}`;
    await q("insert into notifications (user_id, title, body) values ($1, $2, $3)", [r.user_id, r.title, body]);
    if (!push) continue;
    for (const s of await q("select endpoint, p256dh, auth from push_subscriptions where user_id = $1", [r.user_id])) {
      try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title: r.title, body })); }
      catch (e) { const code = (e as { statusCode?: number }).statusCode; if (code === 404 || code === 410) await q("delete from push_subscriptions where endpoint = $1", [s.endpoint]); }
    }
  }
  return due.length;
}
