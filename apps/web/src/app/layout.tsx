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
  openGraph: {
    title: "Singuron",
    description: "What happens to a mind that rewrites itself? The first atom of singularity.",
    url: "https://singuron.com",
    siteName: "Singuron",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
