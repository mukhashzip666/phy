"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import bookContent from "@/data/bookContent.json";
import { MODULE_EXTRA_FORMULAS } from "@/data/moduleFormulasData";
import { useApp } from "@/context/AppContext";
import { MathFormula } from "@/components/MathText";
import { Search, Sparkles, ChevronRight } from "lucide-react";

interface UnifiedFormula {
  key: string;
  moduleId: string;
  sectionId: string;
  title: string;
  latex: string;
  context: string;
  units?: string;
  source?: string;
}

export default function FormulasPage() {
  const { lang, t, askAiAbout, setPageContext } = useApp();
  const isRu = lang === "ru";
  const [query, setQuery] = useState("");
  const [modFilter, setModFilter] = useState<string>("all");

  const allFormulas: UnifiedFormula[] = React.useMemo(() => {
    const extras: UnifiedFormula[] = Object.values(MODULE_EXTRA_FORMULAS)
      .flat()
      .map((f) => ({
        key: f.id,
        moduleId: f.moduleId,
        sectionId: f.sectionId,
        title: f.title,
        latex: f.latex,
        context: f.description,
        units: f.units,
        source: f.source,
      }));
    const textbook: UnifiedFormula[] = bookContent.formulas.map((f, idx) => ({
      key: `book-${f.number}-${idx}`,
      moduleId: f.moduleId,
      sectionId: f.sectionId,
      title: `Формула (${f.number})`,
      latex: f.latex,
      context: f.context,
    }));
    return [...extras, ...textbook];
  }, []);

  useEffect(() => {
    setPageContext({
      pageTitle: isRu ? "Справочник формул по оптике" : "Оптика формулалары",
      summary: `Оқулық пен есептер жинағындағы барлық ${allFormulas.length} негізгі формула`,
    });
  }, [isRu, allFormulas.length, setPageContext]);

  const filtered = allFormulas.filter((f) => {
    if (modFilter !== "all" && f.moduleId !== modFilter) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      f.title.toLowerCase().includes(q) ||
      f.latex.toLowerCase().includes(q) ||
      f.context.toLowerCase().includes(q) ||
      f.sectionId.toLowerCase().includes(q) ||
      (f.source || "").toLowerCase().includes(q)
    );
  });

  const badgeMeta = (modId: string) => {
    if (modId === "mod-1") {
      return {
        label: isRu ? "Геометрическая" : "Геометриялық",
        cls: "bg-secondary-container text-on-secondary-container",
      };
    }
    if (modId === "mod-2") {
      return {
        label: isRu ? "Волновая" : "Толқындық",
        cls: "bg-primary-container text-on-primary-container",
      };
    }
    return {
      label: isRu ? "Квантовая" : "Кванттық",
      cls: "bg-tertiary-container text-on-tertiary-container",
    };
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Pills (Stitch _4) */}
      <div>
        <nav className="mb-2 flex items-center gap-1.5 text-[12px] text-on-surface-variant">
          <Link href="/" className="hover:text-primary hover:underline">
            {isRu ? "Главная" : "Басты бет"}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-on-surface">
            {isRu ? "Формулы" : "Формулалар"}
          </span>
        </nav>

        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="text-[26px] font-bold tracking-tight text-on-surface sm:text-[32px]">
              {filtered.length}{" "}
              {isRu ? "Формул оптики" : "Оптика формулалары"}
            </h1>
            <p className="mt-1 text-[14px] text-on-surface-variant">
              {isRu
                ? "Основные законы, постоянные и единицы СИ в формате KaTeX"
                : "KaTeX форматындағы негізгі заңдар, тұрақтылар және SI өлшем бірліктері"}
            </p>
          </div>

          <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:pb-0">
            {[
              { id: "all", label: `${isRu ? "Все" : "Барлығы"} (${allFormulas.length})` },
              { id: "mod-1", label: isRu ? "Геометрическая" : "Геометриялық" },
              { id: "mod-2", label: isRu ? "Волновая" : "Толқындық" },
              { id: "mod-3", label: isRu ? "Квантовая" : "Кванттық" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setModFilter(tab.id)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-colors duration-150 ${
                  modFilter === tab.id
                    ? "border-primary/30 bg-primary-container text-on-primary-container"
                    : "border-outline-variant bg-surface text-on-surface-variant hover:border-primary hover:text-on-surface"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Clean Academic Search Bar */}
        <div className="relative mt-4">
          <Search className="absolute top-3 left-3.5 h-4 w-4 text-on-surface-variant" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isRu
                ? "Поиск по номеру (1.8, 2.15, 3.10), параграфу или описанию..."
                : "Формула нөмірі (1.8, 2.15, 3.10), параграф немесе сипаттамасы бойынша іздеу..."
            }
            className="w-full rounded-xl border border-outline-variant bg-surface py-2.5 pr-4 pl-10 text-[13px] text-on-surface placeholder-on-surface-variant focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      {/* 3-Column Clean White Formula Cards (Stitch _4) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((f) => {
          const b = badgeMeta(f.moduleId);
          return (
            <div
              key={f.key}
              className="flex min-w-0 flex-col justify-between rounded-2xl border border-outline-variant bg-surface p-5 transition-colors duration-150 hover:border-primary/60"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${b.cls}`}
                    >
                      {b.label}
                    </span>
                    {f.source && (
                      <span className="rounded-md bg-surface-variant px-2 py-0.5 text-[10px] font-semibold text-on-surface-variant">
                        {f.source}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/modules/${f.moduleId}/${f.sectionId}`}
                    className="font-mono text-[12px] font-semibold text-on-surface-variant hover:text-primary hover:underline"
                  >
                    § {f.sectionId}
                  </Link>
                </div>

                <div className="mt-2.5 text-[13px] font-bold text-on-surface">
                  {f.title}
                </div>

                <div className="my-4 flex min-h-[56px] items-center justify-center overflow-x-auto px-1 text-center text-on-surface">
                  <MathFormula latex={f.latex} displayMode />
                </div>

                <p className="line-clamp-3 text-[12px] leading-relaxed text-on-surface-variant">
                  {f.context}
                </p>
                {f.units && (
                  <p className="mt-1.5 font-mono text-[11px] font-medium text-secondary">
                    {f.units}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-outline-variant/70 pt-3">
                <Link
                  href={`/modules/${f.moduleId}/test?tab=problems`}
                  className="text-[12px] font-semibold text-on-surface-variant hover:text-primary"
                >
                  {isRu ? "К задачам →" : "Есептерге →"}
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    askAiAbout(
                      `«${f.title}» формуласын (§ ${f.sectionId}) түсіндіріп берші: $$${f.latex}$$`
                    )
                  }
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{t.askAi}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
