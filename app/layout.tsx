import SiteChrome from "./components/SiteChrome";

import "./globals.css";
import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Syne } from "next/font/google";
import Script from "next/script";
import Providers from "./providers";

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-mono-code",
  display: "swap",
});

export const metadata: Metadata = {
  title: "GII Web",
  keywords: ["GII", "Web", "Next.js", "webpage"],
  description:
    "GII Web is a platform for sharing and discovering web development resources.",

  // Google Search Console verification
  verification: {
    google: "wmN2wfP3S-R0AANiexObbTM64phtj3cPI-wDk2IaEkI",
  },

  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-dark-background font-body text-dark-on-surface antialiased selection:bg-dark-primary selection:text-dark-on-primary">
        <Providers>

        {/* âœ… JSON-LD Structured Data for SEO */}
        <Script
          id="site-navigation-schema"
          type="application/ld+json"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ItemList",
              itemListElement: [
                {
                  "@type": "SiteNavigationElement",
                  position: 1,
                  name: "About",
                  url: "https://globalinfotechindia.com/about/",
                },
                {
                  "@type": "SiteNavigationElement",
                  position: 2,
                  name: "Services",
                  url: "https://globalinfotechindia.com/services/",
                },
                {
                  "@type": "SiteNavigationElement",
                  position: 3,
                  name: "Portfolio",
                  url: "https://globalinfotechindia.com/portfolio/",
                },
                {
                  "@type": "SiteNavigationElement",
                  position: 4,
                  name: "Team",
                  url: "https://globalinfotechindia.com/our-team/",
                },
                {
                  "@type": "SiteNavigationElement",
                  position: 5,
                  name: "Contact Us",
                  url: "https://globalinfotechindia.com/contact-section/",
                },
              ],
            }),
          }}
        />

        <SiteChrome>{children}</SiteChrome>
        </Providers>
      </body>
    </html>
  );
}



