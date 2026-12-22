import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { LocaleProvider } from "@/components/layout/locale-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { DevBanner } from "@/components/layout/dev-banner";
import { PwaRegister } from "@/components/layout/pwa-register";
import { getRequestLocale } from "@/lib/locale";
import { isLocalPreviewMode } from "@/lib/store";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Learning Academy Hub · Prime Amigos",
  description: "Practical AI Skills academy for Prime Amigos learners.",
  applicationName: "Learning Academy Hub",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Learning Academy Hub",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
};

async function Shell({ children }: { children: React.ReactNode }) {
  const locale = await getRequestLocale();
  const localPreview = isLocalPreviewMode();

  return (
    <LocaleProvider initialLocale={locale}>
      <PwaRegister />
      <DevBanner show={localPreview} />
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      <SiteFooter />
    </LocaleProvider>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <Suspense fallback={<div className="p-6 text-sm">Loading…</div>}>
          <Shell>{children}</Shell>
        </Suspense>
      </body>
    </html>
  );
}
