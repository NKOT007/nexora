import Link from "next/link";
export default function NotFound() {
  return <main><div className="card"><h1>Page introuvable</h1><p>Cette adresse n&apos;existe pas ou vous n&apos;y avez pas accès.</p><Link className="btn" href="/">Retour à l&apos;accueil</Link></div></main>;
}
