import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Navbar } from "@/components/Navbar";
import { AiTutorWidget } from "@/components/AiTutorWidget";

const inter = Inter({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1120" },
  ],
};

export const metadata: Metadata = {
  title: "ОПТИКА — Интерактивті оқулық | Қорқыт Ата университеті",
  description:
    "«Оптика» оқу құралы бойынша интерактивті білім беру порталы, 12 виртуалды зертхана, 80 формула және Зерде AI (Калиев Б.К., Аманбаева М.К., Сарыбаева Ә.Х., Әбітаева Ұ.Ә., 2025)",
};

const themeInitScript = `
(function() {
  try {
    var raw = localStorage.getItem("optika_lms_progress_v1");
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.theme === "dark") {
        document.documentElement.classList.add("dark");
        return;
      }
      if (parsed && parsed.theme === "light") {
        document.documentElement.classList.remove("dark");
        return;
      }
    }
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      document.documentElement.classList.add("dark");
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="kk"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-background font-sans text-on-background antialiased selection:bg-primary-container selection:text-on-primary-container">
        <AppProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-5 pb-24 sm:px-6 sm:pt-7 md:pb-12">
              {children}
            </main>
            <footer className="no-print hidden border-t border-outline-variant bg-surface md:block">
              <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-on-surface-variant">
                <div>
                  <div className="font-semibold text-on-surface">
                    ОПТИКА · Интерактивті оқулық (2025)
                  </div>
                  <div className="mt-0.5">
                    Қорқыт Ата атындағы Қызылорда университеті · Авторлары: Б.К. Калиев, М.К. Аманбаева, Ә.Х. Сарыбаева, Ұ.Ә. Әбітаева
                  </div>
                </div>
                <div>© 2025 ОПТИКА оқу платформасы</div>
              </div>
            </footer>
          </div>
          <AiTutorWidget />
        </AppProvider>
      </body>
    </html>
  );
}
