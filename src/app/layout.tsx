import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Sans_SC, Noto_Sans_TC } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { LocaleProvider } from "@/components/layout/locale-provider";
import { AppChrome } from "@/components/layout/app-chrome";
import { BrandingProvider } from "@/components/layout/branding-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { getRequestLocale } from "@/lib/locale";
import { getBrandLogo, isLocalPreviewMode } from "@/lib/store";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSansTc = Noto_Sans_TC({
  variable: "--font-noto-tc",
  weight: ["400", "500", "600", "700"],
  preload: false,
});

const notoSansSc = Noto_Sans_SC({
  variable: "--font-noto-sc",
  weight: ["400", "500", "600", "700"],
  preload: false,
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f6f1" },
    { media: "(prefers-color-scheme: dark)", color: "#1b1f27" },
  ],
  width: "device-width",
  initialScale: 1,
};

async function Shell({ children }: { children: React.ReactNode }) {
  const locale = await getRequestLocale();
  const localPreview = isLocalPreviewMode();
  const logoDataUrl = await getBrandLogo();

  return (
    <LocaleProvider initialLocale={locale}>
      <BrandingProvider initialLogoDataUrl={logoDataUrl}>
        <AppChrome localPreview={localPreview}>{children}</AppChrome>
      </BrandingProvider>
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
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${notoSansTc.variable} ${notoSansSc.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <ThemeProvider>
          <Suspense fallback={<div className="p-6 text-sm">Loading…</div>}>
            <Shell>{children}</Shell>
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
