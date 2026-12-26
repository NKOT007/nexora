"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CalendarDays, CheckSquare, House, Settings, Shield } from "lucide-react";

const links = [["/app", "Accueil", House], ["/app/taches", "Tâches", CheckSquare], ["/app/calendrier", "Calendrier", CalendarDays], ["/app/notifications", "Alertes", Bell], ["/app/reglages", "Réglages", Settings]] as const;

export default function Nav({ admin }: { admin: boolean }) {
  const path = usePathname();
  const all = admin ? [...links, ["/app/admin", "Admin", Shield] as const] : links;
  return (
    <nav className="tabs" aria-label="Menu">
      {all.map(([href, label, Icon]) => (
        <Link key={href} href={href} className={path === href ? "on" : ""} aria-current={path === href ? "page" : undefined}><Icon size={22} aria-hidden /><span>{label}</span></Link>
      ))}
    </nav>
  );
}
