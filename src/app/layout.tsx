import type { Metadata, Viewport } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Navbar } from "@/components/Navbar";
import { AiTutorWidget } from "@/components/AiTutorWidget";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  title: "ОПТИКА — Интерактивті оқу платформасы",
  description:
    "«Оптика» оқу құралы бойынша интерактивті білім беру порталы, 9 виртуалды зертхана және Зерде AI (Калиев Б.К., Аманбаева М.К., Сарыбаева Ә.Х., Әбітаева Ұ.Ә., 2025)",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="kk">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-sky-500/20 selection:text-sky-900">
        <AppProvider>
          <Navbar />
          <main className="mx-auto max-w-7xl px-3 pt-3 pb-24 sm:px-6 sm:pt-6 sm:pb-12">
            {children}
          </main>
          <AiTutorWidget />
        </AppProvider>
      </body>
    </html>
  );
}
