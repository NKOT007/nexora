import Link from "next/link";
import Install from "@/components/install";
import { CalendarDays, CheckSquare, Bell } from "lucide-react";

export default function Home() {
  return (
    <main>
      <p className="logo"><img src="/logo.svg" alt="" width={36} height={36} /> NEXORA</p>
      <section className="hero">
        <h1>Your life. Better organized.</h1>
        <p>Vos tâches, vos rendez-vous et vos rappels au même endroit.</p>
        <Link className="btn big" href="/inscription">Créer mon compte</Link>
        <p><Link href="/connexion">J&apos;ai déjà un compte</Link></p>
        <Install />
      </section>
      <div className="grid">
        <div className="card"><CheckSquare aria-hidden /><h2>Tâches</h2><p>Priorités et échéances.</p></div>
        <div className="card"><CalendarDays aria-hidden /><h2>Calendrier</h2><p>Vos rendez-vous classés par jour.</p></div>
        <div className="card"><Bell aria-hidden /><h2>Rappels</h2><p>Notification sur votre téléphone, même application fermée.</p></div>
      </div>
      <footer><Link href="/confidentialite">Confidentialité</Link></footer>
    </main>
  );
}
