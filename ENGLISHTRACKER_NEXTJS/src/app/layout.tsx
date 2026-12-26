import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./tower-learning.css";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { MainLayout } from "@/components/layout/MainLayout";
import { DictionaryPopup } from "@/components/ui/DictionaryPopup";
import { OfflineBanner } from "@/components/layout/OfflineBanner";
import { InstallHint } from "@/components/layout/InstallHint";
import { ServiceWorkerRegister } from "@/components/layout/ServiceWorkerRegister";
import { IS_ENGLISH, LANGUAGE, LANGUAGE_TITLE } from '@/lib/language';

const plexSans = localFont({
  src: [
    { path: "./fonts/IBMPlexSans-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/IBMPlexSans-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/IBMPlexSans-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/IBMPlexSans-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
});

// The word-typing panel: reads clearly at every size, with Vietnamese accents and phonetic symbols in one file.
const inter = localFont({
  src: "./fonts/InterVariable-subset.woff2",
  weight: "400 700",
  variable: "--font-reading",
  display: "swap",
  preload: false,
});

const plexMono = localFont({
  src: [
    { path: "./fonts/IBMPlexMono-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/IBMPlexMono-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/IBMPlexMono-SemiBold.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
  // mono is only used for timers/scores: don't block first paint downloading 3 extra files
  preload: false,
});

export const metadata: Metadata = {
  title: `${LANGUAGE.brand} — Luyện tập & Theo dõi ${LANGUAGE_TITLE}`,
  applicationName: LANGUAGE.brand,
  description: `Nền tảng luyện tập nghe chép, phát âm, từ vựng và theo dõi tiến độ lớp học ${LANGUAGE.brand}.`,
  icons: {
    icon: [
      { url: "/icons/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: LANGUAGE.brand,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: "#0d1020",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${plexSans.variable} ${plexMono.variable} ${inter.variable} dark antialiased`}
    >
      <body className="min-h-[100dvh] bg-background text-foreground font-sans flex overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-3 focus:py-2 focus:rounded-md focus:bg-primary focus:text-primary-foreground focus:text-sm focus:font-semibold"
        >
          Chuyển đến nội dung chính
        </a>
        <ServiceWorkerRegister />
        <OfflineBanner />
        <InstallHint />
        <AuthGuard>
          <Suspense fallback={null}>
            <MainLayout>{children}</MainLayout>
          </Suspense>
          {IS_ENGLISH && <DictionaryPopup />}
        </AuthGuard>
      </body>
    </html>
  );
}
