"use client";
import { useState } from "react";
import { savePush } from "@/lib/actions";

export default function Push({ publicKey }: { publicKey: string }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function enable() {
    setBusy(true);
    try {
      if (!("PushManager" in window)) throw new Error("Sur iPhone, ajoutez d'abord NEXORA à l'écran d'accueil.");
      if ((await Notification.requestPermission()) !== "granted") throw new Error("Notifications refusées dans le navigateur.");
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey });
      await savePush(JSON.parse(JSON.stringify(sub)));
      setMsg("Notifications activées sur cet appareil.");
    } catch (e) { setMsg(e instanceof Error ? e.message : "Activation impossible."); }
    setBusy(false);
  }
  return <><button className="btn" onClick={enable} disabled={busy}>{busy ? "Chargement…" : "Activer les notifications"}</button>{msg && <p role="status">{msg}</p>}</>;
}
