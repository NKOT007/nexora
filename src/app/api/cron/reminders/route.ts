import { siteUrl } from "@/lib/url";
import { timingSafeEqual } from "node:crypto";
import * as webpush from "web-push";
import { adminClient } from "@/lib/supabase/admin";
import { fmt } from "@/lib/date";

export async function GET(request: Request) {
  const got = Buffer.from(request.headers.get("authorization") ?? ""), want = Buffer.from(`Bearer ${process.env.CRON_SECRET}`);
  if (!process.env.CRON_SECRET || got.length !== want.length || !timingSafeEqual(got, want)) return new Response("Non autorisé", { status: 401 });
  const db = adminClient();
  // La mise à jour réserve les rappels : un même rappel n'est envoyé qu'une fois
  const { data: due, error } = await db.from("reminders").update({ status: "sent" }).eq("status", "scheduled").lte("remind_at", new Date().toISOString()).select("user_id,title,remind_at");
  if (error) return new Response("Erreur", { status: 500 });
  webpush.setVapidDetails(siteUrl, process.env.VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
  for (const r of due ?? []) {
    const body = `Rappel prévu le ${fmt(r.remind_at)}`;
    await db.from("notifications").insert({ user_id: r.user_id, category: "reminder", title: r.title, body, action_url: "/app/notifications" });
    const { data: subs } = await db.from("push_subscriptions").select("endpoint,p256dh,auth").eq("user_id", r.user_id);
    for (const s of subs ?? []) {
      try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title: r.title, body })); }
      catch (e) { const code = (e as { statusCode?: number }).statusCode; if (code === 404 || code === 410) await db.from("push_subscriptions").delete().eq("endpoint", s.endpoint); }
    }
  }
  return Response.json({ sent: due?.length ?? 0 });
}
