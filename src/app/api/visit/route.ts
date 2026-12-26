import { q } from "@/lib/db";

const pages = ["/", "/connexion", "/inscription", "/confidentialite", "/app", "/app/taches", "/app/calendrier", "/app/notifications", "/app/reglages"];
export async function POST(request: Request) {
  const page = (await request.text()).slice(0, 40);
  if (request.headers.get("cookie")?.includes("nx_ok=1") && pages.includes(page)) await q("insert into nx_visits (day, page, n) values (current_date, $1, 1) on conflict (day, page) do update set n = nx_visits.n + 1", [page]);
  return new Response(null, { status: 204 });
}
