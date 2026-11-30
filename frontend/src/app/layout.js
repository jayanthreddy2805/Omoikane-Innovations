import { pageMetadata, SITE_URL } from "@/lib/siteMetadata";
import { organizationJsonLd, serializeJsonLd } from "@/lib/structuredData";
import { Cormorant_Garamond, Inter, Space_Grotesk } from "next/font/google";
import Header from "@/components/layout/header/Header";
import Footer from "@/components/layout/footer";
import ChatbotMount from "@/components/features/chatbot/ChatbotMount";
import ConsentAwareAnalytics from "@/components/features/privacy/ConsentAwareAnalytics";
import CookiePreferences from "@/components/features/privacy/CookiePreferences";
import MotionPreferences from "@/components/layout/motion/MotionPreferences";
import "./globals.css";
import "./clientTypography.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-cormorant-garamond",
  subsets: ["latin"],
  style: ["normal", "italic"],
  preload: false,
});

export const metadata = {
  ...pageMetadata(
    "/",
    "Omoikane Innovations",
    "Designing and developing mission-critical products, autonomous systems, and embedded solutions for aerospace, defense, and industrial applications."
  ),
  applicationName: "Omoikane Innovations",
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png" },
    ],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${cormorantGaramond.variable}`}
    >
      <body suppressHydrationWarning>
        <a href="#main-content" className="skipLink">Skip to main content</a>
        <MotionPreferences>
          <span id="header-top-threshold" aria-hidden="true" style={{ position: 'absolute', top: 20, left: 0, width: 1, height: 1, pointerEvents: 'none' }} />
          <Header />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <Footer />
          <span id="header-bottom-threshold" aria-hidden="true" style={{ display: 'block', height: 1, marginTop: -1, pointerEvents: 'none' }} />
          <ChatbotMount />
          <CookiePreferences />
          <ConsentAwareAnalytics />
        </MotionPreferences>
        <script type="application/ld+json">{serializeJsonLd(organizationJsonLd())}</script>
      </body>
    </html>
  );
}
