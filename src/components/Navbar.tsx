"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { BookOpen, FlaskConical, Sigma, ClipboardList, RotateCcw, Sparkles } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const {
    lang,
    setLang,
    overallProgress,
    resetAllProgress,
    t,
    chatOpen,
    setChatOpen,
  } = useApp();

  const navItems = [
    { href: "/", label: t.navModules, shortLabel: lang === "ru" ? "Модули" : "Модуль", icon: BookOpen, match: (p: string) => p === "/" || p.startsWith("/modules") },
    { href: "/labs", label: t.navLabs, shortLabel: lang === "ru" ? "Лабы" : "Зертхана", icon: FlaskConical, match: (p: string) => p.startsWith("/labs") },
    { href: "/formulas", label: t.navFormulas, shortLabel: lang === "ru" ? "Формулы" : "Формула", icon: Sigma, match: (p: string) => p.startsWith("/formulas") },
    { href: "/tests", label: t.navTests, shortLabel: lang === "ru" ? "Тесты" : "Тесттер", icon: ClipboardList, match: (p: string) => p.startsWith("/tests") },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-6 sm:py-3">
          <Link
            href="/"
            onClick={() => setChatOpen(false)}
            className="flex min-w-0 items-center gap-2 sm:gap-3"
          >
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 font-bold text-white shadow-md shadow-sky-500/20 sm:h-10 sm:w-10">
              ◈
            </div>
            <div className="min-w-0">
              <span className="block truncate text-xs font-extrabold tracking-wide text-slate-900 sm:hidden">
                ОПТИКА
              </span>
              <span className="block truncate text-[10px] font-medium text-slate-500 sm:hidden">
                {lang === "ru" ? "Интерактивный учебник" : "Интерактивті оқулық"}
              </span>
              <span className="hidden truncate text-sm font-extrabold tracking-wide text-slate-900 sm:block sm:text-base">
                {t.siteTitle}
              </span>
              <span className="hidden truncate text-[11px] text-slate-500 sm:block">
                Калиев Б.К., Аманбаева М.К., Сарыбаева Ә.Х., Әбітаева Ұ.Ә. (2025)
              </span>
            </div>
          </Link>

          {/* Desktop / Tablet Nav */}
          <nav className="hidden items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "bg-white text-sky-600 shadow-sm ring-1 ring-slate-200"
                      : "text-slate-600 hover:bg-white/60 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {/* Course Progress Bar (Desktop) */}
            <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 lg:flex">
              <div className="text-[11px] font-medium text-slate-600">
                {t.progressLabel}:{" "}
                <span className="font-bold text-sky-600">{overallProgress}%</span>
              </div>
              <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-teal-500 transition-all duration-300"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
            </div>

            {/* Mobile Progress Pill */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-bold text-sky-600 lg:hidden">
              {overallProgress}%
            </div>

            {/* Language Switcher ҚАЗ / РУС */}
            <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-bold sm:text-xs">
              <button
                type="button"
                onClick={() => setLang("kk")}
                className={`rounded-md px-2 py-1 transition sm:px-2.5 ${
                  lang === "kk"
                    ? "bg-sky-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                ҚАЗ
              </button>
              <button
                type="button"
                onClick={() => setLang("ru")}
                className={`rounded-md px-2 py-1 transition sm:px-2.5 ${
                  lang === "ru"
                    ? "bg-sky-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                РУС
              </button>
            </div>

            {/* Zerde AI quick toggle (Desktop/Tablet) */}
            <button
              type="button"
              onClick={() => setChatOpen(!chatOpen)}
              className="hidden items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-100 sm:flex"
            >
              <Sparkles className="h-3.5 w-3.5 text-sky-600" />
              <span>Зерде AI</span>
            </button>

            {/* Reset Progress */}
            <button
              type="button"
              onClick={() => {
                if (window.confirm(t.resetConfirm)) {
                  resetAllProgress();
                }
              }}
              title={t.resetProgress}
              className="flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-xs font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-100 sm:px-2.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{t.resetProgress}</span>
            </button>
          </div>
        </div>

        {/* Thin Mobile Progress Strip */}
        <div className="h-1 w-full bg-slate-100 lg:hidden">
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-teal-500 transition-all duration-300"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
      </header>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav className="no-print fixed right-0 bottom-0 left-0 z-40 flex items-center justify-around border-t border-slate-200 bg-white/95 px-1 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur-md shadow-[0_-4px_16px_rgba(15,23,42,0.06)] md:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = !chatOpen && item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setChatOpen(false)}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition active:scale-95 ${
                active
                  ? "bg-sky-50 text-sky-600"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? "text-sky-600" : "text-slate-400"}`} />
              <span className="truncate max-w-full px-0.5">{item.shortLabel}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setChatOpen(!chatOpen)}
          className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition active:scale-95 ${
            chatOpen
              ? "bg-sky-50 text-sky-600"
              : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <Sparkles className={`h-5 w-5 ${chatOpen ? "text-sky-600" : "text-sky-500"}`} />
          <span className="truncate max-w-full px-0.5">Зерде AI</span>
        </button>
      </nav>
    </>
  );
}
