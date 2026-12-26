import Link from "next/link";
import { signIn } from "@/lib/actions";
import { Submit } from "@/components/ui";
import Flash from "@/components/flash";

export const metadata = { title: "Connexion", robots: { index: false } };
export default function Page({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  return (
    <main>
      <form action={signIn} className="card form">
        <h1>Connexion</h1><Flash searchParams={searchParams} />
        <label>E-mail<input type="email" name="email" required maxLength={150} autoComplete="email" /></label>
        <label>Mot de passe<input type="password" name="password" required maxLength={72} autoComplete="current-password" /></label>
        <Submit>Se connecter</Submit>
        <Link href="/inscription">Créer un compte</Link>
      </form>
    </main>
  );
}
