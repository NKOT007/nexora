import { q } from "@/lib/db";
import { session } from "@/lib/auth";
import { readAll } from "@/lib/actions";
import { Submit } from "@/components/ui";
import { fmt } from "@/lib/date";

export default async function Page() {
  const { user } = await session();
  const data = await q("select id, title, body, created_at, read_at from notifications where user_id = $1 order by created_at desc limit 100", [user.id]);
  return (
    <>
      <h1>Alertes</h1>
      <form action={readAll}><Submit className="btn soft">Tout marquer comme lu</Submit></form>
      {!data.length && <p>Aucune alerte.</p>}
      {data.map((n) => <div className={`card ${n.read_at ? "done" : ""}`} key={n.id}><b>{n.title}</b><p>{n.body}</p><small>{fmt(n.created_at)}</small></div>)}
    </>
  );
}
