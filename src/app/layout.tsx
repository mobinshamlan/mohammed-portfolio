import type { Metadata, Viewport } from "next";
import { AppWorker } from "@/components/app-worker";
import { SITE_URL, publicUrl } from "@/lib/site";
import "./globals.css";

// Each area loads only its own faces: the portfolio in src/app/(portfolio)/layout.tsx,
// the experiment in src/app/experiment/page.tsx, Version A in src/app/version-a/layout.tsx.

const description =
  "Software engineer in Riyadh building AI products, each with a try-it you can play with in the browser.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Mohammed Bin Shamlan",
    template: "%s — Mohammed Bin Shamlan",
  },
  description,
  // The card shown when the link is shared in a chat or a post.
  openGraph: {
    type: "website",
    siteName: "Mohammed Bin Shamlan",
    title: "Mohammed Bin Shamlan — Software engineer building AI products",
    description,
    images: [
      {
        // Resolved against metadataBase, which already holds the base path.
        url: "/app/share-card.png",
        width: 1200,
        height: 630,
        alt: "Mohammed Bin Shamlan, software engineer building AI products, over a desert at night",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
  },
  applicationName: "Mohammed",
  // Opened from the home screen, the site runs full screen like an app.
  appleWebApp: {
    capable: true,
    title: "Mohammed",
    statusBarStyle: "black",
  },
  icons: {
    apple: publicUrl("/app/apple-touch-icon.png"),
  },
};

export const viewport: Viewport = {
  themeColor: "#0e1029",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="min-h-full">
        {children}
        <AppWorker />
      </body>
    </html>
  );
}
