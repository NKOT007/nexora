import { q } from "@/lib/db";
import { session } from "@/lib/auth";
import { addEvent, remove } from "@/lib/actions";
import { Submit } from "@/components/ui";
import Flash from "@/components/flash";
import { day, fmt } from "@/lib/date";

export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { user } = await session();
  const data = await q("select id, title, starts_at, place from events where user_id = $1 and starts_at >= date_trunc('day', now() at time zone 'Africa/Douala') at time zone 'Africa/Douala' order by starts_at limit 200", [user.id]);
  const days = Map.groupBy(data, (e) => day(e.starts_at));
  return (
    <>
      <h1>Calendrier</h1><Flash searchParams={searchParams} />
      <form action={addEvent} className="card form">
        <label>Titre<input name="title" required maxLength={180} /></label>
        <label>Date et heure<input type="datetime-local" name="start" required /></label>
        <label>Lieu<input name="place" maxLength={200} /></label>
        <label>Me prévenir<select name="before" defaultValue="30"><option value="0">À l&apos;heure</option><option value="30">30 minutes avant</option><option value="60">1 heure avant</option><option value="1440">1 jour avant</option></select></label>
        <Submit>Ajouter</Submit>
      </form>
      {!days.size && <p>Aucun rendez-vous à venir.</p>}
      {[...days].map(([d, list]) => (
        <section key={d}><h2>{d}</h2>{list.map((e) => (
          <div className="card item" key={e.id}>
            <div><b>{e.title}</b><small>{fmt(e.starts_at)}{e.place && ` · ${e.place}`}</small></div>
            <form action={remove}><input type="hidden" name="table" value="events" /><input type="hidden" name="id" value={e.id} /><Submit className="btn danger">Supprimer</Submit></form>
          </div>
        ))}</section>
      ))}
    </>
  );
}
