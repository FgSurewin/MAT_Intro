import type { Metadata, Viewport } from "next";
import { Noto_Serif_SC } from "next/font/google";
import "./globals.css";
import TabBar from "@/components/TabBar";

// Titles only. Chinese fonts come as many small files, so nothing is preloaded.
const serif = Noto_Serif_SC({ weight: "700", preload: false, variable: "--font-serif" });

export const metadata: Metadata = {
  title: "大都会私人导览",
  description: "纽约大都会艺术博物馆 · 中文随身导览",
  formatDetection: { telephone: false, date: false, address: false, email: false }, // stop iOS turning years into links
  appleWebApp: { capable: true, title: "大都会导览", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#171b18",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Chrome on iPhone adds its own attribute to <html> before React starts; without this, dev shows a hydration error.
    <html lang="zh-CN" className={serif.variable} suppressHydrationWarning>
      <body>
        <div className="shell">{children}</div>
        <TabBar />
      </body>
    </html>
  );
}
