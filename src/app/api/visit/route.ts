import { adminClient } from "@/lib/supabase/admin";

const pages = ["/", "/connexion", "/inscription", "/confidentialite", "/app", "/app/taches", "/app/calendrier", "/app/notifications", "/app/reglages"];
export async function POST(request: Request) {
  const page = (await request.text()).slice(0, 40);
  if (request.headers.get("cookie")?.includes("nx_ok=1") && pages.includes(page)) await adminClient().rpc("nx_visit", { p: page });
  return new Response(null, { status: 204 });
}
