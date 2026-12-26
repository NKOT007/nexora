import Link from "next/link";
import { signUp } from "@/lib/actions";
import { Submit } from "@/components/ui";
import Flash from "@/components/flash";

export const metadata = { title: "Créer un compte" };
export default function Page({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  return (
    <main>
      <form action={signUp} className="card form">
        <h1>Créer un compte</h1><Flash searchParams={searchParams} />
        <label>Nom<input name="name" required minLength={2} maxLength={60} autoComplete="name" /></label>
        <label>E-mail<input type="email" name="email" required maxLength={150} autoComplete="email" /></label>
        <label>Mot de passe (8 caractères minimum)<input type="password" name="password" required minLength={8} maxLength={72} autoComplete="new-password" /></label>
        <input name="site" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <label className="check"><input type="checkbox" name="privacy" required /> <span>J&apos;accepte la <Link href="/confidentialite">politique de confidentialité</Link></span></label>
        <Submit>Créer mon compte</Submit>
        <Link href="/connexion">J&apos;ai déjà un compte</Link>
      </form>
    </main>
  );
}
