import Link from "next/link";
import { session } from "@/lib/auth";
import { fmt } from "@/lib/date";

export default async function Dashboard() {
  const { db, user } = await session();
  const [tasks, events, unread] = await Promise.all([
    db.from("tasks").select("id,title,due_at").in("status", ["todo", "in_progress"]).order("due_at", { nullsFirst: false }).limit(5),
    db.from("events").select("id,title,starts_at").gte("starts_at", new Date().toISOString()).order("starts_at").limit(5),
    db.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null),
  ]);
  return (
    <>
      <h1>Bonjour {String(user.user_metadata?.display_name ?? "")}</h1>
      <p><Link href="/app/notifications">{unread.count ?? 0} alerte(s) non lue(s)</Link></p>
      <section className="card"><h2>À faire</h2>
        {tasks.data?.length ? tasks.data.map((t) => <p key={t.id}>{t.title}{t.due_at && <small> · {fmt(t.due_at)}</small>}</p>) : <p>Rien à faire pour le moment.</p>}
        <Link className="btn" href="/app/taches">Ajouter une tâche</Link></section>
      <section className="card"><h2>Prochains rendez-vous</h2>
        {events.data?.length ? events.data.map((e) => <p key={e.id}>{e.title}<small> · {fmt(e.starts_at)}</small></p>) : <p>Aucun rendez-vous prévu.</p>}
        <Link className="btn soft" href="/app/calendrier">Ouvrir le calendrier</Link></section>
    </>
  );
}
