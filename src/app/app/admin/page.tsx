import { notFound } from "next/navigation";
import { session } from "@/lib/auth";
import { q } from "@/lib/db";
import { setBlocked } from "@/lib/actions";
import { Submit } from "@/components/ui";
import { fmt } from "@/lib/date";

export default async function Page() {
  const { user, isAdmin } = await session();
  if (!isAdmin) notFound();
  const [users, visits] = await Promise.all([
    q<{ id: string; name: string; email: string; created_at: string; blocked: boolean }>("select id, name, email, created_at, blocked from nx_users order by created_at desc limit 500"),
    q("select to_char(day, 'DD/MM/YYYY') as day, page, n from nx_visits order by nx_visits.day desc limit 30"),
  ]);
  return (
    <>
      <h1>Administration</h1>
      <h2>Comptes ({users.length})</h2>
      {users.map((u) => {
        const blocked = u.blocked;
        return (
          <div className="card item" key={u.id}>
            <div><b>{u.name}</b><small>{u.email} · inscrit le {fmt(u.created_at)}{blocked && " · bloqué"}</small></div>
            {u.id !== user.id && <form action={setBlocked}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="block" value={blocked ? "0" : "1"} /><Submit className={blocked ? "btn soft" : "btn danger"}>{blocked ? "Débloquer" : "Bloquer"}</Submit></form>}
          </div>
        );
      })}
      <h2>Visites</h2>
      <div className="card">{visits.length ? visits.map((v) => <p key={v.day + v.page}>{v.day} · {v.page} : {v.n}</p>) : <p>Aucune visite comptée.</p>}</div>
    </>
  );
}
