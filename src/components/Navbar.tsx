"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  BookOpen,
  FlaskConical,
  Sigma,
  RotateCcw,
  Sparkles,
  Sun,
  Moon,
} from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const {
    lang,
    setLang,
    theme,
    toggleTheme,
    overallProgress,
    resetAllProgress,
    t,
    chatOpen,
    setChatOpen,
  } = useApp();

  const navItems = [
    {
      href: "/",
      label: lang === "ru" ? "Модули" : "Модульдер",
      shortLabel: lang === "ru" ? "Модули" : "Модуль",
      icon: BookOpen,
      match: (p: string) => p === "/" || p.startsWith("/modules"),
    },
    {
      href: "/labs",
      label: lang === "ru" ? "Лаборатории" : "Зертханалар",
      shortLabel: lang === "ru" ? "Лабы" : "Зертхана",
      icon: FlaskConical,
      match: (p: string) => p.startsWith("/labs"),
    },
    {
      href: "/formulas",
      label: lang === "ru" ? "Формулы" : "Формулалар",
      shortLabel: lang === "ru" ? "Формулы" : "Формула",
      icon: Sigma,
      match: (p: string) => p.startsWith("/formulas"),
    },
  ];

  return (
    <>
      {/* Solid Academic Top Header (No backdrop-blur, 1px hairline border) */}
      <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Brand Mark: Simple lens & ray SVG from Stitch design system */}
          <Link
            href="/"
            onClick={() => setChatOpen(false)}
            className="flex min-w-0 shrink-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-outline-variant bg-primary-container text-primary"
              aria-hidden="true"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3c2.8 3.5 2.8 14.5 0 18-2.8-3.5-2.8-14.5 0-18Z" />
                <line x1="2" y1="9" x2="10" y2="9" />
                <line x1="14" y1="9" x2="22" y2="12" />
                <line x1="2" y1="15" x2="10" y2="15" />
                <line x1="14" y1="15" x2="22" y2="12" />
              </svg>
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-[16px] font-bold leading-tight tracking-tight text-on-surface">
                ОПТИКА
              </span>
              <span className="hidden truncate text-[12px] font-medium text-on-surface-variant sm:inline">
                {lang === "ru" ? "Интерактивный учебник" : "Интерактивті оқулық"}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Негізгі бөлімдер"
            className="hidden items-center gap-1 md:flex"
          >
            {navItems.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3.5 py-2 text-[14px] font-semibold transition-colors duration-150 ${
                    active
                      ? "bg-primary-container text-on-primary-container"
                      : "text-on-surface-variant hover:bg-surface-variant hover:text-on-surface"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Compact Progress Pill */}
            <div
              className="flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-variant px-2.5 py-1.5 text-[12px] font-semibold text-on-surface tabular-nums"
              title={t.progressLabel}
            >
              <span className="relative flex h-4 w-4 items-center justify-center">
                <svg className="h-4 w-4 -rotate-90" viewBox="0 0 20 20">
                  <circle
                    cx="10"
                    cy="10"
                    r="7.5"
                    fill="none"
                    className="stroke-outline-variant"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="10"
                    cy="10"
                    r="7.5"
                    fill="none"
                    className="stroke-primary"
                    strokeWidth="2.5"
                    strokeDasharray={`${(overallProgress / 100) * 47.1} 47.1`}
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span>{overallProgress}%</span>
            </div>

            {/* Language Switcher ҚАЗ / РУС */}
            <div className="flex items-center rounded-lg border border-outline-variant bg-surface-variant p-0.5 text-[12px] font-semibold">
              <button
                type="button"
                onClick={() => setLang("kk")}
                className={`rounded-md px-2 py-1 transition-colors duration-150 sm:px-2.5 ${
                  lang === "kk"
                    ? "bg-primary-container text-on-primary-container"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                ҚАЗ
              </button>
              <button
                type="button"
                onClick={() => setLang("ru")}
                className={`rounded-md px-2 py-1 transition-colors duration-150 sm:px-2.5 ${
                  lang === "ru"
                    ? "bg-primary-container text-on-primary-container"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                РУС
              </button>
            </div>

            {/* Dark / Light Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={
                theme === "dark"
                  ? lang === "ru"
                    ? "Светлая тема"
                    : "Жарық режим"
                  : lang === "ru"
                  ? "Тёмная тема"
                  : "Қараңғы режим"
              }
              aria-label={
                theme === "dark"
                  ? lang === "ru"
                    ? "Переключить на светлую тему"
                    : "Жарық режимге ауысу"
                  : lang === "ru"
                  ? "Переключить на тёмную тему"
                  : "Қараңғы режимге ауысу"
              }
              className="grid h-8 w-8 place-items-center rounded-lg border border-outline-variant bg-surface text-on-surface-variant transition-colors duration-150 hover:border-primary hover:bg-primary-container hover:text-primary"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-tertiary" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Zerde AI Header Button (Desktop/Tablet) */}
            <button
              type="button"
              onClick={() => setChatOpen(!chatOpen)}
              className={`hidden items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[13px] font-semibold transition-colors duration-150 sm:inline-flex ${
                chatOpen
                  ? "border-primary bg-primary text-on-primary"
                  : "border-primary/25 bg-primary-container text-on-primary-container hover:opacity-90"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Зерде AI</span>
            </button>

            {/* Subtle Reset Progress Button */}
            <button
              type="button"
              onClick={() => {
                if (window.confirm(t.resetConfirm)) {
                  resetAllProgress();
                }
              }}
              title={t.resetProgress}
              aria-label={t.resetProgress}
              className="grid h-8 w-8 place-items-center rounded-lg border border-outline-variant bg-surface text-on-surface-variant transition-colors duration-150 hover:border-error/40 hover:bg-error-container hover:text-error"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Solid Mobile 5-Tab Bottom Navigation Bar (min 44px touch targets) */}
      <nav
        aria-label="Мобильді навигация"
        className="no-print fixed right-0 bottom-0 left-0 z-40 flex items-center justify-around border-t border-outline-variant bg-surface px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = !chatOpen && item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setChatOpen(false)}
              className={`flex min-h-[44px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg py-1 text-[11px] font-semibold transition-colors duration-150 ${
                active
                  ? "bg-primary-container text-primary"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <Icon className="h-[19px] w-[19px]" />
              <span className="max-w-full truncate px-0.5">{item.shortLabel}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setChatOpen(!chatOpen)}
          className={`flex min-h-[44px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg py-1 text-[11px] font-semibold transition-colors duration-150 ${
            chatOpen
              ? "bg-primary-container text-primary"
              : "text-tertiary hover:text-on-surface"
          }`}
        >
          <Sparkles className="h-[19px] w-[19px]" />
          <span className="max-w-full truncate px-0.5">Зерде AI</span>
        </button>
      </nav>
    </>
  );
}
