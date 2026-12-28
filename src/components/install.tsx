"use client";
import { useEffect, useState } from "react";

type Invite = Event & { prompt: () => Promise<void> };

/** Bouton d'installation, avec la marche à suivre si le téléphone ne propose rien. */
export default function Install() {
  const [invite, setInvite] = useState<Invite | null>(null);
  const [help, setHelp] = useState(false);
  const [installed, setInstalled] = useState(true);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    const before = (e: Event) => { e.preventDefault(); setInvite(e as Invite); };
    const done = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", before);
    window.addEventListener("appinstalled", done);
    return () => { window.removeEventListener("beforeinstallprompt", before); window.removeEventListener("appinstalled", done); };
  }, []);
  if (installed) return null;
  return (
    <div>
      <button className="btn soft" onClick={async () => { if (invite) { await invite.prompt(); setInvite(null); } else setHelp(true); }}>Installer l&apos;application</button>
      {help && <p role="status">Android : ouvrez ce site dans Chrome, menu ⋮, puis « Installer l&apos;application » ou « Ajouter à l&apos;écran d&apos;accueil ». iPhone : ouvrez dans Safari, bouton Partager, puis « Sur l&apos;écran d&apos;accueil ».</p>}
    </div>
  );
}
