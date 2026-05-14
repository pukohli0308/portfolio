import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { LenisProvider } from "@/components/motion/lenis-provider";
import { VizUnlockProvider } from "@/components/lead-capture/viz-unlock-provider";
import { personal } from "@/lib/content";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://pulkitkohli.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${personal.name} · ${personal.shortTitle}`,
    template: `%s · ${personal.name}`,
  },
  description: personal.subheadline,
  keywords: [
    "AI Engineer",
    "Agentic AI",
    "MCP",
    "Generative AI",
    "Forward Deployed Engineer",
    "Claude",
    "AWS",
    "Azure",
    "GCP",
    "Kubernetes",
    "Pulkit Kohli",
  ],
  authors: [{ name: personal.name }],
  creator: personal.name,
  openGraph: {
    title: `${personal.name} · ${personal.shortTitle}`,
    description: personal.subheadline,
    url: siteUrl,
    siteName: `${personal.name} · Portfolio`,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${personal.name} · ${personal.shortTitle}`,
    description: personal.subheadline,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#13141a" },
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * Inline pre-hydration script — sets the html class to the user's preferred
 * theme before React paints, preventing a flash of dark-on-light or vice versa.
 */
const themeBootstrapScript = `
(function() {
  try {
    var stored = localStorage.getItem('pulkit-portfolio-theme');
    if (stored !== 'light' && stored !== 'dark') {
      stored = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    document.documentElement.classList.add(stored);
    document.documentElement.style.colorScheme = stored;
  } catch (_) {
    document.documentElement.classList.add('dark');
  }
})();
`.trim();

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>): React.ReactElement {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
      </head>
      <body className="min-h-svh bg-[var(--bg)] text-[var(--fg)] font-sans">
        <a
          href="#hero"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:text-[var(--accent-fg)]"
        >
          Skip to content
        </a>
        <VizUnlockProvider>
          <ThemeProvider>
            <LenisProvider>{children}</LenisProvider>
          </ThemeProvider>
        </VizUnlockProvider>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
