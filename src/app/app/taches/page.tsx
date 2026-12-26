import { q } from "@/lib/db";
import { session } from "@/lib/auth";
import { addTask, remove, toggleTask } from "@/lib/actions";
import { Submit } from "@/components/ui";
import Flash from "@/components/flash";
import { fmt } from "@/lib/date";

const prio: Record<string, string> = { low: "Basse", normal: "Normale", high: "Haute", urgent: "Urgente" };
export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { user } = await session();
  const data = await q("select id, title, status, priority, due_at from tasks where user_id = $1 order by status desc, due_at nulls last limit 200", [user.id]);
  return (
    <>
      <h1>Tâches</h1><Flash searchParams={searchParams} />
      <form action={addTask} className="card form">
        <label>Titre<input name="title" required maxLength={180} /></label>
        <label>Échéance (un rappel sera envoyé)<input type="datetime-local" name="due" /></label>
        <label>Priorité<select name="priority" defaultValue="normal">{Object.entries(prio).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <Submit>Ajouter</Submit>
      </form>
      {!data.length && <p>Aucune tâche.</p>}
      {data.map((t) => (
        <div className={`card item ${t.status === "done" ? "done" : ""}`} key={t.id}>
          <div><b>{t.title}</b><small>{prio[t.priority]}{t.due_at && ` · ${fmt(t.due_at)}`}</small></div>
          <div className="row">
            <form action={toggleTask}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="status" value={t.status} /><Submit className="btn soft">{t.status === "done" ? "Reprendre" : "Terminer"}</Submit></form>
            <form action={remove}><input type="hidden" name="table" value="tasks" /><input type="hidden" name="id" value={t.id} /><Submit className="btn danger">Supprimer</Submit></form>
          </div>
        </div>
      ))}
    </>
  );
}
