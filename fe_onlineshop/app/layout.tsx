import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ConfirmDialog } from "@/components/ui/confirm";
import { Toaster } from "@/components/ui/toast";
import { ensureMigrated } from "@/lib/migrate";

// Fonts di-self-host (next/font/local) alih-alih next/font/google: build host
// Hostinger tidak bisa menjangkau fonts.googleapis.com saat build, sehingga
// next/font/google gagal ("Cannot read properties of null"). File woff2 (subset
// latin) disimpan di app/fonts, jadi build tidak lagi butuh akses Google.
const sans = localFont({
  src: "./fonts/manrope-latin.woff2",
  variable: "--font-sans",
  display: "swap",
  weight: "300 800",
});

const display = localFont({
  src: "./fonts/bricolage-latin.woff2",
  variable: "--font-display",
  display: "swap",
  weight: "300 700",
});

const athletic = localFont({
  src: [
    { path: "./fonts/barlow-condensed-700-normal-latin.woff2", weight: "700", style: "normal" },
    { path: "./fonts/barlow-condensed-800-normal-latin.woff2", weight: "800", style: "normal" },
    { path: "./fonts/barlow-condensed-900-normal-latin.woff2", weight: "900", style: "normal" },
    { path: "./fonts/barlow-condensed-700-italic-latin.woff2", weight: "700", style: "italic" },
    { path: "./fonts/barlow-condensed-800-italic-latin.woff2", weight: "800", style: "italic" },
    { path: "./fonts/barlow-condensed-900-italic-latin.woff2", weight: "900", style: "italic" },
  ],
  variable: "--font-athletic",
  display: "swap",
});

const monoRetro = localFont({
  src: [
    { path: "./fonts/space-mono-400-normal-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/space-mono-700-normal-latin.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-mono-retro",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Ayres Modern Essentials",
    template: "%s | Ayres Modern Essentials",
  },
  description:
    "Modern essentials crafted with intention. Quality materials, timeless design.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Auto-apply pending DB migrations on first use after a (re)deploy.
  // Wrapped so a DB hiccup (or a build with no DB) never breaks rendering.
  try {
    await ensureMigrated();
  } catch (err) {
    console.error("[migrate] failed:", err);
  }

  return (
    <html
      lang="id"
      className={`${sans.variable} ${display.variable} ${athletic.variable} ${monoRetro.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        {children}
        <ConfirmDialog />
        <Toaster />
      </body>
    </html>
  );
}
