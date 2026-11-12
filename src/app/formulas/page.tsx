"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import bookContent from "@/data/bookContent.json";
import { useApp } from "@/context/AppContext";
import { MathFormula } from "@/components/MathText";
import { Sigma, Search, Sparkles, BookOpen } from "lucide-react";

export default function FormulasPage() {
  const { t, askAiAbout, setPageContext } = useApp();
  const [query, setQuery] = useState("");
  const [modFilter, setModFilter] = useState<string>("all");

  useEffect(() => {
    setPageContext({
      pageTitle: "Формулалар анықтамалығы",
      summary: `Оқулықтағы барлық ${bookContent.formulas.length} негізгі формула`,
    });
  }, [setPageContext]);

  const filtered = bookContent.formulas.filter((f) => {
    if (modFilter !== "all" && f.moduleId !== modFilter) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      f.number.toLowerCase().includes(q) ||
      f.latex.toLowerCase().includes(q) ||
      f.context.toLowerCase().includes(q) ||
      f.sectionId.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-500/20 text-sky-600">
              <Sigma className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 sm:text-2xl">
                {t.navFormulas} ({filtered.length})
              </h1>
              <p className="text-xs text-slate-500">
                «Оптика» оқулығынан алынған барлық нөмірленген формулалар мен теңдеулер (KaTeX)
              </p>
            </div>
          </div>

          <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:gap-2 sm:pb-0">
            {[
              { id: "all", label: "Барлығы" },
              { id: "mod-1", label: "1. Геометриялық оптика" },
              { id: "mod-2", label: "2. Толқындық оптика" },
              { id: "mod-3", label: "3. Кванттық оптика" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setModFilter(tab.id)}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  modFilter === tab.id
                    ? "bg-sky-600 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative mt-4">
          <Search className="absolute top-2.5 left-3.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Формула нөмірі (мысалы: 1.8, 2.15, 3.10) немесе сипаттамасы бойынша іздеу..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-4 pl-10 text-xs text-slate-900 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
        {filtered.map((f, idx) => (
          <div
            key={`${f.number}-${idx}`}
            className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
          >
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="rounded-md bg-sky-500/15 px-2.5 py-0.5 text-xs font-bold text-sky-700">
                  Формула ({f.number}) · § {f.sectionId}
                </span>
                <Link
                  href={`/modules/${f.moduleId}/${f.sectionId}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-sky-700"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Параграфқа өту</span>
                </Link>
              </div>

              <div className="my-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-slate-900">
                <MathFormula latex={f.latex} displayMode />
              </div>

              <p className="line-clamp-2 text-xs text-slate-500">{f.context}</p>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() =>
                  askAiAbout(
                    `Оқулықтағы (${f.number}) формуласын (§ ${f.sectionId}) түсіндіріп берші: $$${f.latex}$$`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-500/25"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t.askAi}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

