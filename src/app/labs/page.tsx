"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { LABS_META } from "@/data/testsData";
import { useApp } from "@/context/AppContext";
import { MathFormula } from "@/components/MathText";
import { FlaskConical, CheckCircle2, ArrowRight, BookOpen, Play } from "lucide-react";

function LabPhetThumbnail({ id }: { id: number }) {
  return (
    <div className="relative h-32 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
      <svg viewBox="0 0 320 130" className="h-full w-full">
        {id === 1 && (
          <>
            <rect x="0" y="0" width="320" height="65" fill="#e0f2fe" />
            <rect x="0" y="65" width="320" height="65" fill="#93c5fd" />
            <line x1="160" y1="8" x2="160" y2="122" stroke="#475569" strokeDasharray="4 4" />
            <line x1="78" y1="18" x2="160" y2="65" stroke="#ef4444" strokeWidth="4" />
            <line x1="160" y1="65" x2="242" y2="18" stroke="#ef4444" strokeWidth="2.5" opacity="0.55" />
            <line x1="160" y1="65" x2="215" y2="122" stroke="#ef4444" strokeWidth="3.5" />
            <rect x="55" y="10" width="32" height="14" rx="3" transform="rotate(30 71 17)" fill="#475569" />
            <circle cx="160" cy="65" r="34" fill="none" stroke="#334155" strokeDasharray="2 3" opacity="0.5" />
          </>
        )}
        {id === 2 && (
          <>
            <rect x="0" y="0" width="320" height="130" fill="#0f172a" />
            <line x1="10" y1="65" x2="310" y2="65" stroke="#475569" strokeDasharray="5 4" />
            <path d="M160 14 Q178 65 160 116 Q142 65 160 14 Z" fill="#38bdf8" fillOpacity="0.35" stroke="#7dd3fc" strokeWidth="2" />
            <line x1="65" y1="65" x2="65" y2="28" stroke="#facc15" strokeWidth="5" />
            <polyline points="65,28 160,28 255,102" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <polyline points="65,28 160,65 255,102" fill="none" stroke="#fbbf24" strokeWidth="2" />
            <line x1="255" y1="65" x2="255" y2="102" stroke="#2dd4bf" strokeWidth="5" />
          </>
        )}
        {id === 3 && (
          <>
            <rect x="0" y="0" width="320" height="130" fill="#f8fafc" />
            <circle cx="215" cy="65" r="46" fill="#e0f2fe" stroke="#475569" strokeWidth="3" />
            <ellipse cx="180" cy="65" rx="7" ry="22" fill="#38bdf8" fillOpacity="0.5" stroke="#0284c7" />
            <path d="M126 36 L136 36 Q131 65 136 94 L126 94 Q131 65 126 36 Z" fill="#7dd3fc" stroke="#0284c7" />
            <polyline points="20,46 131,46 180,42 259,65" fill="none" stroke="#10b981" strokeWidth="2.2" />
            <polyline points="20,84 131,84 180,88 259,65" fill="none" stroke="#10b981" strokeWidth="2.2" />
            <circle cx="259" cy="65" r="3.5" fill="#10b981" />
          </>
        )}
        {id === 4 && (
          <>
            <rect x="0" y="0" width="320" height="130" fill="#020617" />
            {[16, 30, 44, 58, 72, 86, 100].map((r) => (
              <g key={r} fill="none" stroke="#22c55e" strokeWidth="2" opacity="0.45">
                <circle cx="90" cy="46" r={r} />
                <circle cx="90" cy="84" r={r} />
              </g>
            ))}
            <rect x="86" y="0" width="6" height="40" fill="#64748b" />
            <rect x="86" y="52" width="6" height="26" fill="#64748b" />
            <rect x="86" y="90" width="6" height="40" fill="#64748b" />
            {[18, 36, 54, 72, 90, 108].map((y) => (
              <rect key={y} x="255" y={y} width="16" height="9" fill="#22c55e" opacity="0.85" />
            ))}
          </>
        )}
        {id === 5 && (
          <>
            <rect x="0" y="0" width="320" height="130" fill="#020617" />
            <rect x="155" y="16" width="10" height="58" fill="#ffffff" />
            <rect x="92" y="20" width="6" height="50" fill="#38bdf8" />
            <rect x="100" y="20" width="6" height="50" fill="#22c55e" />
            <rect x="108" y="20" width="6" height="50" fill="#ef4444" />
            <rect x="206" y="20" width="6" height="50" fill="#ef4444" />
            <rect x="214" y="20" width="6" height="50" fill="#22c55e" />
            <rect x="222" y="20" width="6" height="50" fill="#38bdf8" />
            <path d="M25 112 Q95 112 110 92 Q130 112 160 80 Q190 112 210 92 Q225 112 295 112" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
          </>
        )}
        {id === 6 && (
          <>
            <rect x="0" y="0" width="320" height="130" fill="#0b1120" />
            <polygon points="155,18 102,110 208,110" fill="#38bdf8" fillOpacity="0.28" stroke="#7dd3fc" strokeWidth="2.2" />
            <line x1="20" y1="86" x2="128" y2="66" stroke="#ffffff" strokeWidth="4.5" />
            <line x1="128" y1="66" x2="298" y2="48" stroke="#ef4444" strokeWidth="2.5" />
            <line x1="128" y1="66" x2="298" y2="62" stroke="#facc15" strokeWidth="2.5" />
            <line x1="128" y1="66" x2="298" y2="76" stroke="#22c55e" strokeWidth="2.5" />
            <line x1="128" y1="66" x2="298" y2="90" stroke="#3b82f6" strokeWidth="2.5" />
            <line x1="128" y1="66" x2="298" y2="104" stroke="#8b5cf6" strokeWidth="2.5" />
          </>
        )}
        {id === 7 && (
          <>
            <rect x="0" y="0" width="320" height="130" fill="#0b1120" />
            <line x1="20" y1="65" x2="300" y2="65" stroke="#475569" />
            <circle cx="110" cy="65" r="32" fill="#38bdf8" fillOpacity="0.16" stroke="#7dd3fc" strokeWidth="2.5" />
            <line x1="110" y1="36" x2="110" y2="94" stroke="#7dd3fc" strokeWidth="2" />
            <circle cx="215" cy="65" r="32" fill="#2dd4bf" fillOpacity="0.16" stroke="#2dd4bf" strokeWidth="2.5" />
            <line x1="195" y1="45" x2="235" y2="85" stroke="#facc15" strokeWidth="2.5" />
            <path d="M110 65 Q136 22 162 65 T215 65" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
          </>
        )}
        {id === 8 && (
          <>
            <rect x="0" y="0" width="320" height="130" fill="#030712" />
            <defs>
              <linearGradient id="spec" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.45" />
                <stop offset="50%" stopColor="#22c55e" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0.45" />
              </linearGradient>
            </defs>
            <rect x="75" y="15" width="46" height="95" fill="url(#spec)" />
            <line x1="36" y1="15" x2="36" y2="110" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="36" y1="110" x2="295" y2="110" stroke="#94a3b8" strokeWidth="1.5" />
            <path d="M40 110 C68 108 75 26 105 26 C145 26 180 96 290 107" fill="none" stroke="#fbbf24" strokeWidth="3" />
            <path d="M72 15 Q92 92 285 106" fill="none" stroke="#ef4444" strokeDasharray="4 4" strokeWidth="2" />
            <circle cx="268" cy="36" r="14" fill="#fde68a" />
          </>
        )}
        {id === 9 && (
          <>
            <rect x="0" y="0" width="320" height="130" fill="#f1f5f9" />
            <rect x="34" y="34" width="160" height="72" rx="34" fill="#bae6fd" fillOpacity="0.6" stroke="#475569" strokeWidth="2.5" />
            <rect x="52" y="48" width="9" height="44" rx="2" fill="#d97706" />
            <rect x="166" y="48" width="9" height="44" rx="2" fill="#475569" />
            <polygon points="105,12 128,22 61,88 55,52" fill="#8b5cf6" fillOpacity="0.35" />
            <circle cx="88" cy="64" r="4" fill="#0284c7" />
            <circle cx="116" cy="76" r="4" fill="#0284c7" />
            <circle cx="142" cy="58" r="4" fill="#0284c7" />
            <rect x="210" y="20" width="92" height="90" rx="8" fill="#ffffff" stroke="#cbd5e1" />
            <path d="M222 92 L238 92 Q256 42 290 42" fill="none" stroke="#0284c7" strokeWidth="2.5" />
          </>
        )}
        {id === 10 && (
          <>
            <rect x="0" y="0" width="320" height="130" fill="#0b1120" />
            <polygon points="48,65 215,20 215,110" fill="#fde047" fillOpacity="0.24" />
            <circle cx="48" cy="65" r="14" fill="#fde047" />
            <rect x="212" y="34" width="10" height="62" rx="3" fill="#38bdf8" />
            <line x1="35" y1="112" x2="230" y2="112" stroke="#64748b" strokeWidth="3" />
            <rect x="242" y="20" width="66" height="90" rx="8" fill="#0f172a" stroke="#334155" />
            <path d="M250 34 Q264 88 300 98" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
          </>
        )}
        {id === 11 && (
          <>
            <rect x="0" y="0" width="320" height="130" fill="#0b1120" />
            <path d="M120 14 Q146 65 120 116 Q94 65 120 14 Z" fill="#38bdf8" fillOpacity="0.35" stroke="#7dd3fc" strokeWidth="2" />
            <polyline points="20,26 120,26 220,65 290,92" fill="none" stroke="#8b5cf6" strokeWidth="2" />
            <polyline points="20,44 120,44 256,65 290,78" fill="none" stroke="#22c55e" strokeWidth="2" />
            <polyline points="20,104 120,104 282,65 305,58" fill="none" stroke="#ef4444" strokeWidth="2" />
          </>
        )}
        {id === 12 && (
          <>
            <rect x="0" y="0" width="320" height="130" fill="#0b1120" />
            <line x1="20" y1="65" x2="295" y2="65" stroke="#475569" strokeDasharray="4 4" />
            <path d="M24 65 Q36 48 48 65 T72 65 T96 65 T120 65 T144 65" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
            <line x1="156" y1="65" x2="245" y2="24" stroke="#f59e0b" strokeWidth="3" />
            <line x1="156" y1="65" x2="240" y2="108" stroke="#2dd4bf" strokeDasharray="4 3" strokeWidth="2" />
            <circle cx="156" cy="65" r="8" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx="225" cy="100" r="6" fill="#2dd4bf" />
          </>
        )}
      </svg>

      <div className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-amber-400/95 px-2.5 py-1 text-[10px] font-extrabold text-slate-950 shadow">
        <Play className="h-3 w-3 fill-slate-950" />
        <span>PhET-стиль</span>
      </div>
    </div>
  );
}

export default function LabsIndexPage() {
  const { lang, completedLabs, setPageContext } = useApp();

  useEffect(() => {
    setPageContext({
      pageTitle: "Виртуалды зертхана — 12 интерактивті PhET-симуляция",
      summary: "HTML5 Canvas негізіндегі 12 интерактивті PhET-стильдегі зертханалық жұмыс тізімі",
    });
  }, [setPageContext]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-teal-500 text-white shadow-md sm:h-11 sm:w-11">
              <FlaskConical className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 sm:text-2xl">
                Виртуалды зертхана (12 интерактивті PhET-симуляция)
              </h1>
              <p className="text-xs text-slate-500">
                Тікелей экранда сүйреп басқару (лазер, транспортир, қарындаш, фокус, люксметр, Комптон бұрышы), 60 FPS анимация, өлшеу кестесі және PhET Original режимі
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-teal-700 sm:px-4 sm:py-2">
            Орындалды: {completedLabs.length} / 12
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
        {LABS_META.map((lab) => {
          const done = completedLabs.includes(lab.id);
          return (
            <div
              key={lab.id}
              className="group flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-sky-500/60 hover:shadow-md sm:p-5"
            >
              <div>
                <Link href={`/labs/${lab.id}`} className="block">
                  <LabPhetThumbnail id={lab.id} />
                </Link>

                <div className="mt-3 mb-2 flex items-center justify-between">
                  <span className="rounded-lg bg-sky-500/15 px-2.5 py-0.5 text-xs font-bold text-sky-700">
                    Зертхана №{lab.id}
                  </span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" />
                      Орындалды
                    </span>
                  )}
                </div>

                <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                  {lang === "ru" ? lab.titleRu : lab.titleKk}
                </h2>
                <p className="mt-1 text-xs text-slate-500">{lab.subtitleKk}</p>

                <div className="my-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center text-xs text-sky-900">
                  <MathFormula latex={lab.formulaLatex} />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <Link
                  href={`/modules/${lab.moduleId}/${lab.sectionIds[0]}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-sky-700"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>§ {lab.sectionIds.join(", ")}</span>
                </Link>
                <Link
                  href={`/labs/${lab.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-sky-500"
                >
                  <span>Іске қосу</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
