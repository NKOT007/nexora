import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { q } from "@/lib/db";

export type User = { id: string; email: string; name: string; role: string; password_hash: string };
const digest = (t: string) => createHash("sha256").update(t).digest("hex");

export async function openSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  await q("insert into nx_sessions (token, user_id, expires_at) values ($1, $2, now() + interval '30 days')", [digest(token), userId]);
  (await cookies()).set("nx_session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production" && !process.env.NX_LOCAL, sameSite: "lax", path: "/", maxAge: 30 * 86400 });
}
export async function closeSession() {
  const jar = await cookies(), token = jar.get("nx_session")?.value;
  if (token) await q("delete from nx_sessions where token = $1", [digest(token)]);
  jar.delete("nx_session");
}
export const session = cache(async () => {
  const token = (await cookies()).get("nx_session")?.value;
  const [user] = token ? await q<User>("select u.* from nx_sessions s join nx_users u on u.id = s.user_id where s.token = $1 and s.expires_at > now() and not u.blocked", [digest(token)]) : [];
  if (!user) redirect("/connexion");
  return { user, isAdmin: user.role === "admin" };
});
