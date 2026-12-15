import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import "./globals.css";
import { AppProvider } from "@/lib/store";

const cairo = localFont({
  src: "../assets/fonts/Cairo-Variable.ttf",
  weight: "200 1000",
  variable: "--font-cairo",
  display: "swap",
});

const plex = localFont({
  src: [
    { path: "../assets/fonts/IBMPlexMono-Regular.ttf", weight: "400" },
    { path: "../assets/fonts/IBMPlexMono-Medium.ttf", weight: "500" },
    { path: "../assets/fonts/IBMPlexMono-SemiBold.ttf", weight: "600" },
  ],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ALG-BOOKS — نظام إدارة المكتبة والمطبعة",
  description:
    "نظام لإدارة الكتب وملفات PDF والطباعة والمبيعات النقدية والمخزون.",
};

export const viewport: Viewport = {
  themeColor: "#111827",
  width: "device-width",
  initialScale: 1,
};

const themeScript = `
(function(){
  try{
    var t = localStorage.getItem("alg-theme") || "dark";
    document.documentElement.setAttribute("data-theme", t);
    document.documentElement.setAttribute("dir","rtl");
    document.documentElement.setAttribute("lang","ar");
  }catch(e){}
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" data-theme="dark" className={`${cairo.variable} ${plex.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
