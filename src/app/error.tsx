"use client";
export default function Error({ reset }: { reset: () => void }) {
  return <main><div className="card"><h1>Un problème est survenu</h1><p>Vos données sont conservées. Réessayez.</p><button className="btn" onClick={reset}>Réessayer</button></div></main>;
}
