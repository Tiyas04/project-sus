import type { Metadata } from "next";
import { Suspense } from "react";
import "@fontsource/dm-serif-display/400.css";
import "@fontsource/dm-serif-display/400-italic.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "@fontsource/ibm-plex-mono/700.css";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SmoothMotionProvider } from "@/components/motion/MotionPrimitives";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.siteName} · ${siteConfig.institutionName} | ${siteConfig.newsletterName}`,
    template: `%s · ${siteConfig.siteName}`,
  },
  description:
    "ECE-RNC is the student-run Relations and Newsletter Cell of the Department of Electronics & Communication Engineering at NIT Rourkela, showcasing faculty, labs, alumni, students, and Ec-ho Pulse.",
  keywords: [
    "ECE-RNC",
    "Ec-ho Pulse",
    "NIT Rourkela",
    "Electronics and Communication Engineering",
    "faculty works",
    "ECE alumni",
    "departmental engineering newsletter",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-paper text-ink selection:bg-orange/25 selection:text-ink">
        <SmoothMotionProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-red focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-warm-white"
          >
            Skip to main content
          </a>
          <Suspense fallback={<div className="h-24 border-b-2 border-ink bg-paper" />}>
            <SiteHeader />
          </Suspense>
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </SmoothMotionProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
