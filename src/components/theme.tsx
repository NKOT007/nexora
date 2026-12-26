"use client";
export default function Theme() {
  const set = (v: string) => { document.cookie = `theme=${v}; max-age=31536000; path=/; SameSite=Lax`; document.documentElement.dataset.theme = v; };
  return <div className="row"><button className="btn soft" onClick={() => set("light")}>Clair</button><button className="btn soft" onClick={() => set("dark")}>Sombre</button></div>;
}
