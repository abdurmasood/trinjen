import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { SITE_DESCRIPTION, SITE_URL } from "./site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

// Separate from the upright font: the design only uses the light italic.
const cormorantItalic = Cormorant_Garamond({
  variable: "--font-cormorant-italic",
  subsets: ["latin"],
  weight: "300",
  style: "italic",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Trinjen By Saima | Custom Desi Couture Atelier",
  description: SITE_DESCRIPTION,
  openGraph: { siteName: "Trinjen By Saima", type: "website" },
  twitter: { card: "summary_large_image" },
};

// Lets the phone chat bar measure the space around the home indicator.
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${cormorantItalic.variable} ${inter.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
