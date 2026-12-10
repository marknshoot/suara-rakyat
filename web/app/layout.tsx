import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const shoulders = localFont({
  src: [
    { path: "./fonts/big-shoulders-700.woff2", weight: "700" },
    { path: "./fonts/big-shoulders-900.woff2", weight: "900" },
  ],
  variable: "--font-shoulders",
  display: "swap",
});

const marker = localFont({
  src: [{ path: "./fonts/permanent-marker-400.woff2", weight: "400" }],
  variable: "--font-marker",
  display: "swap",
});

const jakarta = localFont({
  src: [
    { path: "./fonts/plus-jakarta-sans-400.woff2", weight: "400" },
    { path: "./fonts/plus-jakarta-sans-500.woff2", weight: "500" },
    { path: "./fonts/plus-jakarta-sans-600.woff2", weight: "600" },
    { path: "./fonts/plus-jakarta-sans-700.woff2", weight: "700" },
  ],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = localFont({
  src: [
    { path: "./fonts/jetbrains-mono-400.woff2", weight: "400" },
    { path: "./fonts/jetbrains-mono-600.woff2", weight: "600" },
  ],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Suara Rakyat · Baca nada ulasan aplikasi layanan publik",
  description:
    "617.722 ulasan warga untuk Mobile JKN, JMO, SatuSehat, MyPertamina, KAI Access, dan Info BMKG dibaca oleh tiga model sentimen. Tulis ulasanmu dan pilih modelnya.",
};

export const viewport: Viewport = {
  themeColor: "#ce1126",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${shoulders.variable} ${marker.variable} ${jakarta.variable} ${jetbrains.variable} antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
