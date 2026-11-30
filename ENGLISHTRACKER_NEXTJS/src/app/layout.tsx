import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import "./tower-learning.css";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { MainLayout } from "@/components/layout/MainLayout";
import { DictionaryPopup } from "@/components/ui/DictionaryPopup";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ME ENGLISH — Luyện tập & Theo dõi Tiếng Anh",
  applicationName: "ME ENGLISH",
  description: "Nền tảng luyện tập nghe chép, phát âm, từ vựng và theo dõi tiến độ lớp học ME ENGLISH.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ME ENGLISH",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: "#0B0E14",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${plexSans.variable} ${plexMono.variable} dark antialiased`}
    >
      <body className="min-h-[100dvh] bg-background text-foreground font-sans flex overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-3 focus:py-2 focus:rounded-md focus:bg-primary focus:text-primary-foreground focus:text-sm focus:font-semibold"
        >
          Chuyển đến nội dung chính
        </a>
        <AuthGuard>
          <Suspense fallback={null}>
            <MainLayout>{children}</MainLayout>
          </Suspense>
          <DictionaryPopup />
        </AuthGuard>
      </body>
    </html>
  );
}
