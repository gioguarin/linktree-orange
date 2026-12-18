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

const utmCleanScript = `
  (function(){var r=History.prototype.replaceState,k=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'],dp='',ch='';function s(u){var x=new URL(u,window.location.origin),m=false;for(var i=0;i<k.length;i++){if(x.searchParams.has(k[i])){x.searchParams.delete(k[i]);m=true;}}var q=x.searchParams.toString();return{m:m,rel:x.pathname+(q?'?'+q:'')+x.hash,href:x.toString()};}try{var f=s(window.location.href);if(f.m){dp=window.location.pathname+window.location.search+window.location.hash;ch=f.href;}}catch(e){}function c(){try{var res=s(window.location.href);if(!res.m)return;var st=window.history.state;if(st&&typeof st==='object'&&typeof st.current==='string'&&st.current.indexOf('utm_')!==-1){st=Object.assign({},st,{current:res.rel});}r.call(window.history,st,'',res.rel);}catch(e){}}window.__gioStripUtm=function(t,p){if(dp&&p&&!p.name&&p.url===ch&&(p.referrer===dp||p.referrer===window.location.origin+dp)){return null;}setTimeout(c,0);setTimeout(c,150);setTimeout(c,500);setTimeout(c,1200);return p;};window.addEventListener('load',function(){setTimeout(c,100);setTimeout(c,800);},{once:true});})();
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
        <script dangerouslySetInnerHTML={{ __html: utmCleanScript }} />
        <script
          defer
          src="https://analytics.gioguarin.com/script.js"
          data-website-id="70dfa70d-e082-4722-ad87-1c42b1a313be"
          data-domains="gioguar.in,www.gioguar.in"
          data-before-send="__gioStripUtm"
        />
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
