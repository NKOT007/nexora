import Link from "next/link";
export const metadata = { title: "Politique de confidentialité" };
export default function Page() {
  return (
    <main><article className="card">
      <h1>Politique de confidentialité</h1>
      <h2>Données enregistrées</h2><p>Nom, e-mail, mot de passe (chiffré), tâches, rendez-vous, rappels, notifications et, si vous les activez, l&apos;adresse technique de notification de votre appareil. L&apos;adresse IP est conservée pour limiter les abus de connexion et d&apos;inscription.</p>
      <h2>Qui voit quoi</h2><p>Chaque utilisateur voit uniquement ses données. L&apos;administrateur voit la liste des comptes (nom, e-mail, dates) et peut les bloquer, mais l&apos;application ne lui affiche pas vos tâches ni vos rendez-vous.</p>
      <h2>Prestataires</h2><p>Hébergement par Vercel et base de données par Supabase, hors du Cameroun. Les notifications passent par le service de votre navigateur (Google, Mozilla, Apple ou Microsoft).</p>
      <h2>Cookies</h2><p>Cookies de session et de thème. Les visites (page et date) ne sont comptées qu&apos;avec votre accord, gardé 6 mois.</p>
      <h2>Vos droits</h2><p>Dans Réglages, vous pouvez télécharger vos données et supprimer votre compte. Au Cameroun, la loi n° 2024/017 du 23 décembre 2024 protège les données personnelles.</p>
      <p><Link href="/">Retour à l&apos;accueil</Link></p>
    </article></main>
  );
}
