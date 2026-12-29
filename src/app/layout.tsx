import type { Metadata, Viewport } from "next";
import { AppWorker } from "@/components/app-worker";
import { SITE_URL, publicUrl } from "@/lib/site";
import "./globals.css";

// Each area loads only its own faces: the portfolio in src/app/(home)/layout.tsx,
// Gthrz in src/app/projects/gthrz/layout.tsx,
// the experiment in src/app/experiment/page.tsx, Version A in src/app/version-a/layout.tsx.

const description =
  "Software engineer in Riyadh building AI products. See the six projects, the skills and the CV. Open to work.";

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
        alt: "The name Mohammed Bin Shamlan in giant black letters on a colour, with a small picture between them",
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
    statusBarStyle: "default",
  },
  icons: {
    apple: publicUrl("/app/apple-touch-icon.png"),
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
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
