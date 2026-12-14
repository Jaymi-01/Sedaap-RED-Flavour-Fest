import type { Metadata, Viewport } from "next";
import "@fontsource/rammetto-one/400.css";
import "@fontsource/titan-one/400.css";
import "@fontsource/anton/400.css";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: "Sedaap Supreme RED Flavour Fest | Dec 17–18, 2026 · Unilag",
  description:
    "Two days of flavour, aroma, music, games and unforgettable moments. Be among the first to experience the NEW Sedaap Supreme RED Noodles at Unilag, December 17th–18th, 2026.",
  openGraph: {
    title: "The RED Experience starts here — Sedaap Supreme RED Flavour Fest",
    description: "December 17th–18th, 2026 · Unilag · 2pm. Secure your spot!",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#b90404",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#register">
          Skip to registration
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
