"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** Application installable, comptage des visites avec accord. */
export default function Client() {
  const path = usePathname();
  const [ask, setAsk] = useState(false);
  const choice = () => document.cookie.match(/(?:^|; )nx_ok=([01])/)?.[1];
  useEffect(() => { navigator.serviceWorker?.register("/sw.js").catch(() => {}); }, []);
  useEffect(() => {
    const c = choice();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAsk(c === undefined);
    if (c === "1") fetch("/api/visit", { method: "POST", body: path }).catch(() => {});
  }, [path]);
  if (!ask) return null;
  const set = (v: 0 | 1) => { document.cookie = `nx_ok=${v}; max-age=15552000; path=/; SameSite=Lax`; setAsk(false); };
  return (
    <div className="consent">
      <p>Acceptez-vous que nous comptions les visites des pages ? Sans publicité ni outil extérieur. <a href="/confidentialite">En savoir plus</a></p>
      <button className="btn" onClick={() => set(1)}>Accepter</button> <button className="btn soft" onClick={() => set(0)}>Refuser</button>
    </div>
  );
}
