import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { AppProviders } from "@/components/providers/app-providers";
import { SiteHeader } from "@/components/festsync/site-header";
import { SiteFooter } from "@/components/festsync/site-footer";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const interMono = JetBrains_Mono({ variable: "--font-inter-mono", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "FestSync — One calendar. Every campus event.",
  description: "FestSync is the single clean calendar where student clubs and local organisers post college fests, hackathons, open mics, workshops and sports tournaments — and collect registrations in two minutes.",
  keywords: ["FestSync", "college fest", "hackathon", "open mic", "workshop", "sports tournament", "student events", "event registration"],
  authors: [{ name: "FestSync" }],
  openGraph: {
    title: "FestSync — One calendar. Every campus event.",
    description: "Discover and host college fests, hackathons, open mics, workshops and sports tournaments across India.",
    siteName: "FestSync",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${interMono.variable} antialiased bg-background text-foreground min-h-screen flex flex-col`}>
        <AppProviders>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </AppProviders>
        <Toaster />
      </body>
    </html>
  );
}