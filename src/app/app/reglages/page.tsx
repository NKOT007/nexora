import Link from "next/link";
import { session } from "@/lib/auth";
import { changePassword, deleteAccount, signOut } from "@/lib/actions";
import { Submit } from "@/components/ui";
import Flash from "@/components/flash";
import Push from "@/components/push";
import Theme from "@/components/theme";

export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { user } = await session();
  return (
    <>
      <h1>Réglages</h1><Flash searchParams={searchParams} /><p>{user.email}</p>
      <section className="card"><h2>Notifications</h2><Push publicKey={process.env.VAPID_PUBLIC_KEY ?? ""} /></section>
      <section className="card"><h2>Thème</h2><Theme /></section>
      <form action={changePassword} className="card form"><h2>Mot de passe</h2><label>Nouveau mot de passe<input type="password" name="password" required minLength={8} maxLength={72} autoComplete="new-password" /></label><Submit>Changer</Submit></form>
      <section className="card"><h2>Mes données</h2><a className="btn soft" href="/api/export" download>Télécharger mes données</a><p><Link href="/confidentialite">Politique de confidentialité</Link></p></section>
      <form action={deleteAccount} className="card form"><h2>Supprimer mon compte</h2><label>Écrivez SUPPRIMER<input name="confirm" required maxLength={10} /></label><Submit className="btn danger">Supprimer définitivement</Submit></form>
      <form action={signOut}><Submit className="btn soft">Se déconnecter</Submit></form>
    </>
  );
}
