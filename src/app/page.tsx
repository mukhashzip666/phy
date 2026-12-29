"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import bookContent from "@/data/bookContent.json";
import { LABS_META } from "@/data/testsData";
import { useApp } from "@/context/AppContext";
import { MathFormula } from "@/components/MathText";
import {
  Lock,
  CheckCircle2,
  Unlock,
  BookOpen,
  FlaskConical,
  Award,
  ArrowRight,
  Sparkles,
  FileQuestion,
  ClipboardList,
} from "lucide-react";

export default function HomePage() {
  const {
    lang,
    t,
    readSections,
    miniTestScores,
    finalTestScores,
    completedLabs,
    isModuleUnlocked,
    getModuleProgress,
    setPageContext,
    askAiAbout,
  } = useApp();

  useEffect(() => {
    setPageContext({
      pageTitle: "Басты бет — Модульдер мен зертханалар дашборды",
      summary: "3 модуль, 20 параграф, 12 виртуалды зертхана",
    });
  }, [setPageContext]);

  return (
    <div className="space-y-6 sm:space-y-10">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-indigo-50 p-4 sm:rounded-3xl sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-5 sm:gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2.5 sm:space-y-3">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-bold text-sky-700 sm:px-3 sm:text-xs">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Қорқыт Ата атындағы Қызылорда университеті · 2025</span>
            </span>
            <h1 className="text-xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              {t.siteTitle}
            </h1>
            <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
              Болашақ физика мұғалімдері мен студенттерге арналған интерактивті цифрлық оқулық (авторлары:{" "}
              <strong className="text-slate-900">
                {bookContent.metadata.authors.join(", ")}
              </strong>
              ). 3 модуль, 20 теориялық параграф, KaTeX формулалар, деңгейлік тестілеу және 12 интерактивті PhET-зертхана.
            </p>
            <div className="grid grid-cols-1 gap-2 pt-1.5 sm:flex sm:flex-wrap sm:gap-3 sm:pt-2">
              <Link
                href="/modules/mod-1/1.1"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-sky-500/25 transition hover:bg-sky-400 active:scale-[0.99] sm:text-sm"
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>Оқуды бастау (§ 1.1)</span>
              </Link>
              <div className="grid grid-cols-2 gap-2 sm:contents">
                <Link
                  href="/labs"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2.5 text-xs font-bold text-slate-900 transition hover:border-sky-500/50 hover:bg-slate-100 active:scale-[0.99] sm:px-4 sm:text-sm"
                >
                  <FlaskConical className="h-4 w-4 shrink-0 text-sky-600" />
                  <span className="truncate">12 Зертхана</span>
                </Link>
                <Link
                  href="/tests"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-300 bg-indigo-50 px-3 py-2.5 text-xs font-bold text-indigo-800 transition hover:bg-indigo-100 active:scale-[0.99] sm:px-4 sm:text-sm"
                >
                  <ClipboardList className="h-4 w-4 shrink-0 text-indigo-600" />
                  <span className="truncate">
                    {lang === "ru" ? "Конструктор тестов" : "Тест құру (Мұғалім)"}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    askAiAbout("«Оптика» курсының құрылымы мен негізгі бөлімдері туралы қысқаша айтып берші.")
                  }
                  className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/10 px-3 py-2.5 text-xs font-bold text-sky-700 transition hover:bg-sky-500/20 active:scale-[0.99] sm:col-span-1 sm:px-4 sm:text-sm"
                >
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span className="truncate">{t.askAi}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:min-w-[300px] sm:gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-2.5 text-center sm:rounded-2xl sm:p-4">
              <div className="text-lg font-extrabold text-sky-600 sm:text-2xl">
                {readSections.length}/20
              </div>
              <div className="mt-0.5 text-[10px] text-slate-500 sm:mt-1 sm:text-[11px]">Параграфтар</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-2.5 text-center sm:rounded-2xl sm:p-4">
              <div className="text-lg font-extrabold text-teal-600 sm:text-2xl">
                {completedLabs.length}/12
              </div>
              <div className="mt-0.5 text-[10px] text-slate-500 sm:mt-1 sm:text-[11px]">Зертханалар</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-2.5 text-center sm:rounded-2xl sm:p-4">
              <div className="text-lg font-extrabold text-amber-600 sm:text-2xl">
                {bookContent.formulas.length}
              </div>
              <div className="mt-0.5 text-[10px] text-slate-500 sm:mt-1 sm:text-[11px]">Формулалар</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Modules Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Оқу модульдері (3 тарау)
            </h2>
            <p className="text-xs text-slate-500">
              Келесі модульді ашу үшін алдыңғы модульдің қорытынды тестінен кемінде 70% жинау қажет
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {bookContent.modules.map((mod) => {
            const unlocked = isModuleUnlocked(mod.id);
            const sectionIds = mod.sections.map((s) => s.id);
            const progress = getModuleProgress(mod.id, sectionIds);
            const finalScore = finalTestScores[mod.id];
            const completed = (finalScore ?? 0) >= 70;

            return (
              <div
                key={mod.id}
                className={`flex min-w-0 flex-col justify-between rounded-2xl border p-4 transition sm:p-5 ${
                  unlocked
                    ? "border-slate-200 bg-white shadow-sm hover:border-slate-300"
                    : "border-slate-200 bg-slate-100/70 opacity-80"
                }`}
              >
                <div>
                  {/* Status Badge */}
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-extrabold text-sky-600">
                      Модуль {mod.number}
                    </span>
                    {completed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t.statusCompleted} ({finalScore}%)
                      </span>
                    ) : unlocked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 px-2.5 py-1 text-xs font-bold text-sky-700">
                        <Unlock className="h-3.5 w-3.5" />
                        {t.statusOpen}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-800">
                        <Lock className="h-3.5 w-3.5" />
                        {t.statusLocked}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900">
                    {lang === "ru" ? mod.titleRu : mod.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    {mod.description}
                  </p>

                  {/* Module Progress */}
                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-[11px] text-slate-500">
                      <span>Орындалуы</span>
                      <span className="font-bold text-sky-600">{progress}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-sky-400 transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Sections List */}
                  <div className="mt-4 space-y-1.5 border-t border-slate-200 pt-3">
                    {mod.sections.map((sec) => {
                      const isRead = readSections.includes(sec.id);
                      const miniScore = miniTestScores[sec.id];
                      return unlocked ? (
                        <Link
                          key={sec.id}
                          href={`/modules/${mod.id}/${sec.id}`}
                          className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
                        >
                          <span className="line-clamp-1 font-medium">
                            {sec.title}
                          </span>
                          <span className="flex shrink-0 items-center gap-1.5">
                            {miniScore !== undefined && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-teal-700">
                                {miniScore}%
                              </span>
                            )}
                            {isRead ? (
                              <span className="text-emerald-600 font-bold">✓</span>
                            ) : (
                              <ArrowRight className="h-3 w-3 text-slate-500" />
                            )}
                          </span>
                        </Link>
                      ) : (
                        <div
                          key={sec.id}
                          className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-500"
                        >
                          <span className="line-clamp-1">{sec.title}</span>
                          <Lock className="h-3 w-3 shrink-0" />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Module Actions */}
                <div className="mt-5 border-t border-slate-200 pt-4">
                  {unlocked ? (
                    <div className="flex flex-col gap-2">
                      <Link
                        href={`/modules/${mod.id}/test`}
                        className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 px-4 py-2.5 text-xs font-bold text-white transition hover:opacity-95"
                      >
                        <Award className="h-4 w-4" />
                        <span>
                          {t.finalTestBtn} (15 сұрақ)
                          {finalScore !== undefined ? ` · ${finalScore}%` : ""}
                        </span>
                      </Link>
                      <Link
                        href={`/modules/${mod.id}/test#review`}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-800 transition hover:border-sky-500/50"
                      >
                        <FileQuestion className="h-3.5 w-3.5 text-sky-600" />
                        <span>
                          {t.reviewQuestionsTitle} ({mod.reviewQuestions.length})
                        </span>
                      </Link>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-amber-500/30 bg-amber-50 p-3 text-center text-xs text-amber-800">
                      🔒 {t.lockedHint}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 12 Virtual Laboratories Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Виртуалды зертхана (12 PhET-стильдегі симуляция)
            </h2>
            <p className="text-xs text-slate-500">
              HTML5 Canvas · 60 FPS сәулелер мен толқындар трассировкасы, графиктер және өлшеу кестесі
            </p>
          </div>
          <Link
            href="/labs"
            className="text-xs font-bold text-sky-600 hover:underline sm:text-sm"
          >
            Барлығын ашу →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LABS_META.map((lab) => {
            const done = completedLabs.includes(lab.id);
            return (
              <Link
                key={lab.id}
                href={`/labs/${lab.id}`}
                className="group flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-sky-500/60 hover:bg-white"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-bold text-sky-700">
                      Зертхана №{lab.id}
                    </span>
                    {done && (
                      <span className="text-xs font-bold text-emerald-600">
                        Орындалды ✓
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-sky-700">
                    {lang === "ru" ? lab.titleRu : lab.titleKk}
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {lab.subtitleKk}
                  </p>
                </div>

                <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-sky-900">
                  <MathFormula latex={lab.formulaLatex} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

