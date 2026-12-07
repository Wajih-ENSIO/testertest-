import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Codex — The Hero's Chronicle",
  description:
    "Your life. Your character. Your campaign. A dark-fantasy companion for quests, habits, reflection, and personal progression.",
  applicationName: "Codex",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Codex",
  },
  icons: {
    icon: [
      {
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230b0916'/%3E%3Cpath d='M22 7 13 16l-3-1-3 6 6-3-1-3 9-9z' fill='%23f2c14e'/%3E%3Cpath d='M9 24h14' stroke='%23a8324a' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E",
        type: "image/svg+xml",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0916",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;900&family=Pixelify+Sans:wght@500;700&family=Barlow:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-void antialiased">{children}</body>
    </html>
  );
}
