import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, DM_Mono } from "next/font/google";
import { MotionConfig } from "framer-motion";
import { profile, siteUrl } from "@/lib/content";
import { HashLinkHandler } from "@/components/layout/HashLinkHandler";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap", weight: ["400", "500", "600", "700"] });
const dmMono = DM_Mono({ subsets: ["latin"], variable: "--font-dm-mono", display: "swap", weight: ["400", "500"] });

const title = `${profile.name} · Software Engineer`;
const description =
  "Ankit Kumar is a software engineer building scalable distributed systems, real-time WebSocket gateways, APIs and cloud infrastructure.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s · ${profile.name}` },
  description,
  keywords: ["Ankit Kumar", "software engineer", "software developer", "Node.js", "Python", "Kubernetes", "distributed systems", "WebSockets", "portfolio"],
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: siteUrl, title, description, siteName: profile.name, locale: "en_US" },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#06080D",
  colorScheme: "dark",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "Software Engineer",
  url: siteUrl,
  address: { "@type": "PostalAddress", addressLocality: "Delhi", addressCountry: "IN" },
  sameAs: [profile.socials.github, profile.socials.linkedin],
  knowsAbout: ["Software Engineering", "Distributed Systems", "Node.js", "Python", "Kubernetes", "PostgreSQL", "Redis"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} ${dmMono.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
        >
          Skip to content
        </a>
        <MotionConfig reducedMotion="user">
          {children}
          <ScrollToTop />
        </MotionConfig>
        <HashLinkHandler />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      </body>
    </html>
  );
}
