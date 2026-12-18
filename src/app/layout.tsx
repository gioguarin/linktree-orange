import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ToastContainer from "@/components/Toast";
import PixelOcean from "@/components/PixelOcean";
import AnimatedFavicon from "@/components/AnimatedFavicon";
import { USER_CONFIG } from "@/lib/config";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(`https://${USER_CONFIG.domain}`),
  title: `${USER_CONFIG.name} — ${USER_CONFIG.domain}`,
  description: USER_CONFIG.bio,
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: `${USER_CONFIG.name} — ${USER_CONFIG.domain}`,
    description: USER_CONFIG.bio,
    url: `https://${USER_CONFIG.domain}`,
    siteName: USER_CONFIG.domain,
    type: "profile",
    images: [
      {
        url: `https://${USER_CONFIG.domain}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: `${USER_CONFIG.domain} — ${USER_CONFIG.name} Digital Link Hub (@r1otctrl)`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${USER_CONFIG.name} — ${USER_CONFIG.domain}`,
    description: USER_CONFIG.bio,
    images: [`https://${USER_CONFIG.domain}/og-image.jpg`],
  },
};

const themeInitScript = `
  (function() {
    try {
      var saved = localStorage.getItem('theme');
      var theme = saved || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
      document.documentElement.setAttribute('data-theme', theme);
      document.documentElement.classList.toggle('dark', theme === 'dark');
    } catch (e) {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.documentElement.classList.add('dark');
    }
  })();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <AnimatedFavicon />
        <PixelOcean />
        <div className="relative z-[1] min-h-screen">{children}</div>
        <ToastContainer />
      </body>
    </html>
  );
}
