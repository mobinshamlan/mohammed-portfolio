import type { Metadata, Viewport } from "next";
import { AppWorker } from "@/components/app-worker";
import { publicUrl } from "@/lib/site";
import "./globals.css";

// Each area loads only its own faces: the portfolio in src/app/(portfolio)/layout.tsx,
// the experiment in src/app/experiment/page.tsx, Version A in src/app/version-a/layout.tsx.

export const metadata: Metadata = {
  title: {
    default: "Mohammed Bin Shamlan",
    template: "%s — Mohammed Bin Shamlan",
  },
  description:
    "Software developer in Saudi Arabia. Six products so far: Naqah, Gthrz, Amanah, Kashta, Seet and Tammeni.",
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
  themeColor: "#0a0f1d",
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
