"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { LABS_META } from "@/data/testsData";
import { useApp } from "@/context/AppContext";
import { MathFormula } from "@/components/MathText";
import { FlaskConical, CheckCircle2, ArrowRight, BookOpen } from "lucide-react";

export default function LabsIndexPage() {
  const { lang, completedLabs, setPageContext } = useApp();

  useEffect(() => {
    setPageContext({
      pageTitle: "Виртуалды зертхана — 9 интерактивті симуляция",
      summary: "HTML5 Canvas негізіндегі 9 зертханалық жұмыс тізімі",
    });
  }, [setPageContext]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-500/20 text-sky-600 sm:h-11 sm:w-11">
              <FlaskConical className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 sm:text-2xl">
                Виртуалды зертхана (9 интерактивті симуляция)
              </h1>
              <p className="text-xs text-slate-500">
                HTML5 Canvas (60 FPS), параметрлерді басқару, графиктер, өлшеулер кестесі және есептеулерді автотексеру
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-teal-700 sm:px-4 sm:py-2">
            Орындалды: {completedLabs.length} / 9
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
        {LABS_META.map((lab) => {
          const done = completedLabs.includes(lab.id);
          return (
            <div
              key={lab.id}
              className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-sky-500/60 sm:p-5"
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="rounded-lg bg-sky-500/15 px-2.5 py-1 text-xs font-bold text-sky-700">
                    Зертхана №{lab.id}
                  </span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" />
                      Орындалды
                    </span>
                  )}
                </div>

                <h2 className="text-base font-bold text-slate-900">
                  {lang === "ru" ? lab.titleRu : lab.titleKk}
                </h2>
                <p className="mt-1 text-xs text-slate-500">{lab.subtitleKk}</p>

                <div className="my-4 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-3 text-center text-xs text-sky-900">
                  <MathFormula latex={lab.formulaLatex} />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2">
                <Link
                  href={`/modules/${lab.moduleId}/${lab.sectionIds[0]}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-sky-700"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>§ {lab.sectionIds.join(", ")}</span>
                </Link>
                <Link
                  href={`/labs/${lab.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-sky-400"
                >
                  <span>Зертхананы ашу</span>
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

