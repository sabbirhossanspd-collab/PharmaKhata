import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Inter } from "next/font/google";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const anekBangla = Anek_Bangla({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bangla",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PharmaKhata",
    template: "%s | PharmaKhata",
  },
  description:
    "স্থানীয় ফার্মেসির ওষুধ, রোগী ও হিসাব ব্যবস্থাপনার সহজ মোবাইল ওয়েব অ্যাপ।",
  applicationName: "PharmaKhata",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/logo-icon.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "PharmaKhata",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#059669",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="bn"
      className={`${inter.variable} ${anekBangla.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#F1F5F9] font-sans leading-relaxed text-slate-900 antialiased selection:bg-emerald-100 selection:text-emerald-900">
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
