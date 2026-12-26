import Nav from "@/components/nav";
import { after } from "next/server";
import { session } from "@/lib/auth";
import { sendDueReminders } from "@/lib/reminders";
export const metadata = { robots: { index: false } };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { isAdmin } = await session();
  after(() => sendDueReminders().catch(() => {}));
  return <><main className="app">{children}</main><Nav admin={isAdmin} /></>;
}
