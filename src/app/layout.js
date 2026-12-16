import { Arimo, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import Cursor from "@/components/cursor";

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

export const metadata = {
  title: "Portfolio",
  description: "Portfolio — canvas 2D infinite",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${arimo.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="h-full overflow-hidden">
        <Cursor />
        {children}
      </body>
    </html>
  );
}
