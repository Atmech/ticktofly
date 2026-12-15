import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  icons: {
    icon: '/new_logo.jpeg',
    shortcut: '/new_logo.jpeg',
    apple: '/new_logo.jpeg',
  },
  title: "TickToFly | Flights & Holidays for Indian Travellers",
  description:
    "Plan domestic trips and international holidays from India with TickToFly. Personalised flights, hotels, honeymoon packages, family holidays and group travel.",
  keywords: [
    "travel agency for Indian travellers",
    "holiday packages from India",
    "luxury travel",
    "concierge service",
    "group travel",
    "honeymoon packages",
    "adventure tours",
  ],
  authors: [{ name: "TickToFly Inc." }],
  openGraph: {
    title: "TickToFly | Your Next Journey Starts in India",
    description:
      "Flights, hotels and personalised holidays for Indian travellers. Plan a domestic getaway, honeymoon, family holiday or international trip from India.",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN" className="scroll-smooth">
      <head>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=AW-17995180897"
          strategy="afterInteractive"
        />
        <Script id="google-gtag" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-17995180897');
          `}
        </Script>
      </head>
      <body
        className={`${inter.variable} ${montserrat.variable} antialiased bg-white text-[#111318]`}
      >
        {children}
      </body>
    </html>
  );
}
