import { Grounds } from "@/components/layout/Grounds";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { CookieBar } from "@/components/layout/CookieBar";
import { Cursor } from "@/components/layout/Cursor";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Motion } from "@/components/layout/Motion";
import { TalkPanel } from "@/components/contact/TalkPanel";
import { Wipe } from "@/components/layout/Wipe";
import { World } from "@/components/layout/World";
import { Dock } from "@/components/assistant/Dock";
import { site } from "@/content/site";
import { Ld, orgLd, siteLd } from "@/lib/seo";
import "./globals.css";

const archivo = localFont({
  src: "../fonts/archivo-latin.woff2",
  variable: "--font-archivo",
  weight: "400 800",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "100% 125%" }],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "LYNORM", template: "%s | LYNORM" },
  applicationName: "LYNORM",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48" },
    ],
    apple: "/apple-touch-icon.png",
  },
  category: "technology",
  formatDetection: { telephone: false },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || undefined },
};
export const viewport: Viewport = {
  themeColor: "#3b0a16",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * Runs before the first paint, so a visitor who chose the light theme never sees the dark one
 * flash.
 */
const themeScript = `try{if(localStorage.getItem("lynorm-theme")==="light"){document.documentElement.dataset.theme="light";document.querySelector('meta[name="theme-color"]')?.setAttribute("content","#e6ebec")}}catch(e){}`;

/**
 * The frame around every page: 3D scene, header, page, footer, contact panel, Norm and the cookie
 * question.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body data-tone="deep" suppressHydrationWarning>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Grounds />
        <World />
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <Dock />
        <TalkPanel />
        <CookieBar />
        <Wipe />
        <Cursor />
        <Motion />
        <Ld graph={[orgLd, siteLd]} />
      </body>
    </html>
  );
}
