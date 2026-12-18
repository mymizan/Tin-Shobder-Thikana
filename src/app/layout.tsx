import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "তিন শব্দের ঠিকানা · Three Bengali Words",
  description:
    "Map-first demo: select any point in Bangladesh to see its three-word Bengali demo address, then share or navigate to it.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body className="bg-slate-100 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
