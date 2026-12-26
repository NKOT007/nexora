import { siteUrl } from "@/lib/url";
import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import Client from "@/components/client";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "NEXORA — Organisez tâches, rendez-vous et rappels", template: "%s · NEXORA" },
  description: "NEXORA vous aide à organiser vos tâches, votre calendrier et vos rappels. Your life. Better organized.",
  applicationName: "NEXORA",
  icons: { icon: "/logo.svg", apple: "/icon-192.png" },
};
export const viewport: Viewport = { themeColor: "#2453d4", viewportFit: "cover" };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const theme = (await cookies()).get("theme")?.value;
  return (
    <html lang="fr" data-theme={theme === "dark" || theme === "light" ? theme : undefined}>
      <body>{children}<Client /></body>
    </html>
  );
}
