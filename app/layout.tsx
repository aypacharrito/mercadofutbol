import type { Metadata, Viewport } from "next";
import { AccountProvider } from "@/components/account-provider";
import { Analytics } from "@/components/analytics";
import { AppShell } from "@/components/app-shell";
import { SiteFooter } from "@/components/site-footer";
import { collectionDefinitions } from "@/lib/collections";
import "./globals.css";
import "./finish.css";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://mercadofutbol.shop";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Mercado Fútbol | Soccer Jerseys",
    template: "%s | Mercado Fútbol",
  },
  description: "Shop Fan and Player soccer jerseys, retro kits, national teams, kids styles, and custom name-and-number options.",
  openGraph: {
    title: "Mercado Fútbol",
    description: "Wear the beautiful game.",
    url: appUrl,
    siteName: "Mercado Fútbol",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b110f" },
  ],
};

const navigationCollections = collectionDefinitions.map(({ slug, shortLabel }) => ({ slug, shortLabel }));

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AccountProvider>
          <AppShell navigationCollections={navigationCollections}>{children}</AppShell>
          <SiteFooter />
        </AccountProvider>
        <Analytics />
      </body>
    </html>
  );
}
