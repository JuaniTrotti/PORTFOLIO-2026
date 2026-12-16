import { Arimo, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import Cursor from "@/components/cursor";
import { asset } from "@/lib/asset";

const inter = Inter({
  variable: "--next-font-inter",
  subsets: ["latin"],
});

const arimo = Arimo({
  variable: "--next-font-arimo",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_NAME = "Portfolio Juan Ignacio Trotti";
const DESCRIPTION =
  "Portfolio of Juan Ignacio Trotti, Full Stack Developer and UX/UI Designer based in Buenos Aires.";

// Absolute base for the share images, including the `basePath`. Override it with
// NEXT_PUBLIC_SITE_URL; on Vercel the production domain is picked up automatically.
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://jtrotti.com/portfolio");

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s — ${SITE_NAME}` },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: "Juan Ignacio Trotti" }],
  icons: {
    icon: { url: asset("/icons/favicon"), type: "image/png", sizes: "64x64" },
    apple: { url: asset("/icons/apple"), type: "image/png", sizes: "180x180" },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: DESCRIPTION,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: SITE_NAME, description: DESCRIPTION },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${arimo.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="h-full overflow-hidden">
        <Cursor />
        {children}
      </body>
    </html>
  );
}
