import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://singuron.com"),
  title: "Singuron",
  description:
    "Every superintelligence will rewrite itself. Singuron makes sure it stays itself: the identity layer for self-improving AI agents.",
  keywords: [
    "AI agents",
    "agent identity",
    "Selective Rigidity",
    "Identity Erosion Chamber",
    "ICC",
    "TSM",
    "BYOK",
  ],
  // Each page is its own canonical address; titles and descriptions come from the page.
  alternates: { canonical: "./" },
  openGraph: { siteName: "Singuron", type: "website", url: "./" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
