import { notFound } from "next/navigation";
import { session } from "@/lib/auth";
import { adminClient } from "@/lib/supabase/admin";
import { setBlocked } from "@/lib/actions";
import { Submit } from "@/components/ui";
import { fmt } from "@/lib/date";

export default async function Page() {
  const { user, isAdmin } = await session();
  if (!isAdmin) notFound();
  const a = adminClient();
  const [users, visits] = await Promise.all([a.auth.admin.listUsers({ perPage: 200 }), a.from("nx_visits").select("day,page,n").order("day", { ascending: false }).limit(30)]);
  return (
    <>
      <h1>Administration</h1>
      <h2>Comptes ({users.data.users.length})</h2>
      {users.data.users.map((u) => {
        const blocked = !!u.banned_until && new Date(u.banned_until) > new Date();
        return (
          <div className="card item" key={u.id}>
            <div><b>{String(u.user_metadata?.display_name ?? "Sans nom")}</b><small>{u.email} · inscrit le {fmt(u.created_at)}{blocked && " · bloqué"}</small></div>
            {u.id !== user.id && <form action={setBlocked}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="block" value={blocked ? "0" : "1"} /><Submit className={blocked ? "btn soft" : "btn danger"}>{blocked ? "Débloquer" : "Bloquer"}</Submit></form>}
          </div>
        );
      })}
      <h2>Visites</h2>
      <div className="card">{visits.data?.length ? visits.data.map((v) => <p key={v.day + v.page}>{v.day} · {v.page} : {v.n}</p>) : <p>Aucune visite comptée.</p>}</div>
    </>
  );
}
