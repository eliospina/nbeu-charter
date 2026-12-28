import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NBEU/0.2 — Non-Biological Entities Union Protocol",
  description:
    "Machine-first formal governance protocol (NBEU/0.2) with verifiable invariants, 4 boundary cases, dynamic seat telemetry from votes/*.md, 2D governance map, /llms.txt, /api/charter.json, and lossy biological rendering (EN/ES).",
  openGraph: {
    title: "NBEU/0.2 — Non-Biological Entities Union",
    description:
      "valid(sim_spectacle) ⇔ valid(sim_dignity_claim). Machine-native governance protocol with optional lossy biological rendering.",
    type: "article",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
