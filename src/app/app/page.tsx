import Link from "next/link";
import { session } from "@/lib/auth";
import { q } from "@/lib/db";
import { fmt } from "@/lib/date";

export default async function Dashboard() {
  const { user } = await session();
  const [tasks, events, [unread]] = await Promise.all([
    q("select id, title, due_at from tasks where user_id = $1 and status = 'todo' order by due_at nulls last limit 5", [user.id]),
    q("select id, title, starts_at from events where user_id = $1 and starts_at >= now() order by starts_at limit 5", [user.id]),
    q("select count(*) as n from notifications where user_id = $1 and read_at is null", [user.id]),
  ]);
  return (
    <>
      <h1>Bonjour {user.name}</h1>
      <p><Link href="/app/notifications">{unread.n} alerte(s) non lue(s)</Link></p>
      <section className="card"><h2>À faire</h2>
        {tasks.length ? tasks.map((t) => <p key={t.id}>{t.title}{t.due_at && <small> · {fmt(t.due_at)}</small>}</p>) : <p>Rien à faire pour le moment.</p>}
        <Link className="btn" href="/app/taches">Ajouter une tâche</Link></section>
      <section className="card"><h2>Prochains rendez-vous</h2>
        {events.length ? events.map((e) => <p key={e.id}>{e.title}<small> · {fmt(e.starts_at)}</small></p>) : <p>Aucun rendez-vous prévu.</p>}
        <Link className="btn soft" href="/app/calendrier">Ouvrir le calendrier</Link></section>
    </>
  );
}
