"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { LABS_META } from "@/data/testsData";
import { useApp } from "@/context/AppContext";
import { MathFormula } from "@/components/MathText";
import { CheckCircle2, ChevronRight } from "lucide-react";

/**
 * Clean flat 2D scientific diagrams on pure white (#FFFFFF) background
 * matching Stitch design_system.md and _3/screen.png.
 */
function FlatLabDiagram({ id }: { id: number }) {
  return (
    <div className="flex h-32 w-full items-center justify-center bg-surface px-4 py-2">
      <svg viewBox="0 0 280 110" className="h-full w-full max-w-[260px]">
        {id === 1 && (
          <>
            <rect x="20" y="54" width="240" height="44" fill="#E0F2FE" />
            <line x1="20" y1="54" x2="260" y2="54" stroke="#0369A1" strokeWidth="1.5" />
            <line x1="140" y1="10" x2="140" y2="100" stroke="#64748B" strokeWidth="1.2" strokeDasharray="4 4" />
            <line x1="68" y1="18" x2="140" y2="54" stroke="#0369A1" strokeWidth="2.2" />
            <line x1="140" y1="54" x2="212" y2="18" stroke="#B45309" strokeWidth="1.6" strokeDasharray="4 3" />
            <line x1="140" y1="54" x2="182" y2="98" stroke="#0F766E" strokeWidth="2.2" />
          </>
        )}
        {id === 2 && (
          <>
            <line x1="20" y1="55" x2="260" y2="55" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="4 4" />
            <path d="M140 12 Q156 55 140 98 Q124 55 140 12 Z" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.8" />
            <line x1="32" y1="30" x2="138" y2="30" stroke="#0369A1" strokeWidth="1.8" />
            <line x1="32" y1="80" x2="138" y2="80" stroke="#0369A1" strokeWidth="1.8" />
            <line x1="142" y1="30" x2="245" y2="68" stroke="#0F766E" strokeWidth="1.8" />
            <line x1="142" y1="80" x2="245" y2="42" stroke="#0F766E" strokeWidth="1.8" />
            <circle cx="212" cy="55" r="3.5" fill="#B45309" />
          </>
        )}
        {id === 3 && (
          <>
            <circle cx="185" cy="55" r="38" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
            <ellipse cx="154" cy="55" rx="6" ry="18" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.5" />
            <path d="M104 28 L113 28 Q108 55 113 82 L104 82 Q108 55 104 28 Z" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.5" />
            <polyline points="24,38 108,38 154,35 222,55" fill="none" stroke="#0F766E" strokeWidth="1.8" />
            <polyline points="24,72 108,72 154,75 222,55" fill="none" stroke="#0F766E" strokeWidth="1.8" />
            <circle cx="222" cy="55" r="3.5" fill="#15803D" />
          </>
        )}
        {id === 4 && (
          <>
            <path d="M35 55 Q62 22 90 55 T145 55 T200 55 T245 55" fill="none" stroke="#0369A1" strokeWidth="2" />
            <path d="M35 55 Q62 88 90 55 T145 55 T200 55 T245 55" fill="none" stroke="#0F766E" strokeWidth="2" />
            {[90, 145, 200].map((x) => (
              <circle key={x} cx={x} cy="55" r="3.5" fill="#0F766E" />
            ))}
          </>
        )}
        {id === 5 && (
          <>
            <line x1="90" y1="16" x2="90" y2="94" stroke="#1E293B" strokeWidth="2.5" strokeDasharray="8 6" />
            <line x1="25" y1="55" x2="88" y2="55" stroke="#0369A1" strokeWidth="2" />
            <line x1="92" y1="55" x2="245" y2="55" stroke="#0F766E" strokeWidth="2" />
            <line x1="92" y1="45" x2="245" y2="22" stroke="#B45309" strokeWidth="1.8" />
            <line x1="92" y1="65" x2="245" y2="88" stroke="#6366F1" strokeWidth="1.8" />
          </>
        )}
        {id === 6 && (
          <>
            <polygon points="130,14 86,92 174,92" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.8" />
            <line x1="22" y1="74" x2="108" y2="54" stroke="#64748B" strokeWidth="2.4" />
            <line x1="152" y1="52" x2="252" y2="34" stroke="#DC2626" strokeWidth="1.8" />
            <line x1="154" y1="56" x2="252" y2="50" stroke="#D97706" strokeWidth="1.8" />
            <line x1="156" y1="60" x2="252" y2="66" stroke="#0F766E" strokeWidth="1.8" />
            <line x1="158" y1="64" x2="252" y2="82" stroke="#0369A1" strokeWidth="1.8" />
            <line x1="160" y1="68" x2="252" y2="96" stroke="#6D28D9" strokeWidth="1.8" />
          </>
        )}
        {id === 7 && (
          <>
            <line x1="24" y1="55" x2="256" y2="55" stroke="#0369A1" strokeWidth="1.6" />
            <rect x="98" y="20" width="14" height="70" rx="6" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.8" />
            <rect x="168" y="20" width="14" height="70" rx="6" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.8" />
            <line x1="114" y1="55" x2="166" y2="55" stroke="#6366F1" strokeWidth="2" strokeDasharray="4 4" />
          </>
        )}
        {id === 8 && (
          <>
            <line x1="36" y1="92" x2="252" y2="92" stroke="#64748B" strokeWidth="1.5" />
            <path d="M44 92 C74 90 92 24 128 24 C172 24 198 84 246 90" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.2" />
            <line x1="128" y1="20" x2="128" y2="92" stroke="#B45309" strokeWidth="1.2" strokeDasharray="3 3" />
            <circle cx="128" cy="24" r="3.5" fill="#B45309" />
          </>
        )}
        {id === 9 && (
          <>
            <ellipse cx="140" cy="58" rx="76" ry="34" fill="#F1F5F9" stroke="#475569" strokeWidth="1.8" />
            <rect x="86" y="40" width="8" height="36" rx="2" fill="#B45309" />
            <rect x="186" y="40" width="8" height="36" rx="2" fill="#0F766E" />
            <line x1="62" y1="18" x2="88" y2="48" stroke="#6D28D9" strokeWidth="2.2" />
            <line x1="98" y1="58" x2="182" y2="58" stroke="#0369A1" strokeWidth="1.6" strokeDasharray="4 4" />
            <circle cx="122" cy="58" r="3.5" fill="#0369A1" />
            <circle cx="146" cy="54" r="3.5" fill="#0369A1" />
            <circle cx="164" cy="61" r="3.5" fill="#0369A1" />
          </>
        )}
        {id === 10 && (
          <>
            <polygon points="52,55 186,18 186,92" fill="#FEF3C7" />
            <circle cx="52" cy="55" r="10" fill="#B45309" />
            <line x1="186" y1="22" x2="186" y2="88" stroke="#0369A1" strokeWidth="3.5" />
            <line x1="42" y1="98" x2="210" y2="98" stroke="#64748B" strokeWidth="1.5" />
            <path d="M216 26 Q226 78 262 88" fill="none" stroke="#0369A1" strokeWidth="2" />
          </>
        )}
        {id === 11 && (
          <>
            <path d="M110 14 Q130 55 110 96 Q90 55 110 14 Z" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.8" />
            <polyline points="24,26 110,26 202,55 256,74" fill="none" stroke="#6D28D9" strokeWidth="1.6" />
            <polyline points="24,42 110,42 224,55 256,64" fill="none" stroke="#0F766E" strokeWidth="1.6" />
            <polyline points="24,84 110,84 242,55 262,50" fill="none" stroke="#B91C1C" strokeWidth="1.6" />
          </>
        )}
        {id === 12 && (
          <>
            <line x1="20" y1="55" x2="260" y2="55" stroke="#CBD5E1" strokeDasharray="4 4" />
            <path d="M24 55 Q34 42 44 55 T64 55 T84 55 T104 55 T124 55" fill="none" stroke="#0369A1" strokeWidth="2" />
            <line x1="138" y1="55" x2="224" y2="20" stroke="#B45309" strokeWidth="2.2" />
            <line x1="138" y1="55" x2="218" y2="92" stroke="#0F766E" strokeWidth="1.8" strokeDasharray="4 3" />
            <circle cx="138" cy="55" r="6" fill="#0369A1" />
            <circle cx="206" cy="86" r="4.5" fill="#0F766E" />
          </>
        )}
      </svg>
    </div>
  );
}

export default function LabsIndexPage() {
  const { lang, completedLabs, setPageContext } = useApp();
  const isRu = lang === "ru";

  useEffect(() => {
    setPageContext({
      pageTitle: isRu
        ? "Виртуальные лаборатории (12 симуляций)"
        : "12 Виртуалды зертхана",
      summary: "PhET-стильдегі 12 интерактивті оптикалық зертхана",
    });
  }, [isRu, setPageContext]);

  const badgeByModule = (modId: string) => {
    if (modId === "mod-1") return "bg-primary-container text-on-primary-container";
    if (modId === "mod-2") return "bg-secondary-container text-on-secondary-container";
    return "bg-tertiary-container text-on-tertiary-container";
  };

  return (
    <div className="space-y-6">
      {/* Header Row (Stitch _3 Clean Editorial Style) */}
      <div>
        <nav className="mb-2 flex items-center gap-1.5 text-[12px] text-on-surface-variant">
          <Link href="/" className="hover:text-primary hover:underline">
            {isRu ? "Главная" : "Басты бет"}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-on-surface">
            {isRu ? "Лаборатории" : "Зертханалар"}
          </span>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold tracking-tight text-on-surface sm:text-[32px]">
              {isRu
                ? `${LABS_META.length} Виртуальных лабораторий`
                : `${LABS_META.length} Виртуалды зертхана`}
            </h1>
            <p className="mt-1 text-[14px] text-on-surface-variant">
              {isRu
                ? "Интерактивная трассировка лучей в реальном времени (PhET-стиль) и управление физическими параметрами"
                : "Нақты уақыттағы сәулелік трассировка (PhET-стиль) және физикалық параметрлерді басқару"}
            </p>
          </div>

          <span className="rounded-full bg-success-container px-3.5 py-1.5 font-mono text-[12px] font-semibold text-on-success-container tabular-nums">
            {completedLabs.length} / {LABS_META.length}{" "}
            {isRu ? "выполнено" : "орындалды"}
          </span>
        </div>
      </div>

      {/* 3-Column Academic Lab Cards (Stitch _3) */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {LABS_META.map((lab) => {
          const done = completedLabs.includes(lab.id);
          return (
            <Link
              key={lab.id}
              href={`/labs/${lab.id}`}
              className="group flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-outline-variant bg-surface p-5 transition-colors duration-150 hover:border-primary"
            >
              <div>
                <FlatLabDiagram id={lab.id} />

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badgeByModule(
                      lab.moduleId
                    )}`}
                  >
                    Лаб. №{lab.id}
                  </span>
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  ) : (
                    <span className="text-[12px] font-semibold text-primary group-hover:underline">
                      {isRu ? "Запустить" : "Іске қосу"}
                    </span>
                  )}
                </div>

                <h2 className="mt-2.5 text-[15px] font-bold leading-snug text-on-surface group-hover:text-primary">
                  {(isRu ? lab.titleRu : lab.titleKk).replace(/^Лаб\.\s*№\d+:\s*/, "")}
                </h2>
              </div>

              <div className="mt-3.5 overflow-x-auto rounded-lg border border-outline-variant bg-background px-3 py-2 text-center text-[12px] text-on-surface">
                <MathFormula latex={lab.formulaLatex} />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
