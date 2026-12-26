import Nav from "@/components/nav";
import { session } from "@/lib/auth";
export const metadata = { robots: { index: false } };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { isAdmin } = await session();
  return <><main className="app">{children}</main><Nav admin={isAdmin} /></>;
}
