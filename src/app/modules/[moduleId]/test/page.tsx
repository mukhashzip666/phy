"use client";

import React, { useState, useEffect, use, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import bookContent from "@/data/bookContent.json";
import { MODULE_FINAL_TESTS, FinalQuestion } from "@/data/testsData";
import {
  MODULE_PROBLEMS,
  PhysicsProblem,
  ProblemDifficulty,
} from "@/data/moduleProblemsData";
import { MODULE_EXTRA_FORMULAS } from "@/data/moduleFormulasData";
import { useApp } from "@/context/AppContext";
import { MathText, MathFormula } from "@/components/MathText";
import {
  Award,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Sparkles,
  Printer,
  FileQuestion,
  Calculator,
  Sigma,
  ClipboardCheck,
  ChevronDown,
  ChevronUp,
  Search,
  ChevronRight,
  RotateCcw,
  BookOpen,
} from "lucide-react";

type ControlTab = "test" | "problems" | "formulas" | "review";

function ModuleControlContent({ moduleId }: { moduleId: string }) {
  const searchParams = useSearchParams();
  const {
    lang,
    t,
    finalTestScores,
    saveFinalTestScore,
    solvedProblems,
    markProblemSolved,
    reviewAnswers,
    saveReviewAnswer,
    studentInfo,
    setStudentInfo,
    askAiAbout,
    setPageContext,
  } = useApp();

  const isRu = lang === "ru";
  const mod = bookContent.modules.find((m) => m.id === moduleId);
  const questions: FinalQuestion[] = MODULE_FINAL_TESTS[moduleId] || [];
  const problems: PhysicsProblem[] = MODULE_PROBLEMS[moduleId] || [];
  const extraFormulas = MODULE_EXTRA_FORMULAS[moduleId] || [];
  const bookFormulas = bookContent.formulas.filter(
    (f) => f.moduleId === moduleId
  );
  const totalFormulasCount = extraFormulas.length + bookFormulas.length;

  const initialTab = (() => {
    const param = searchParams.get("tab");
    if (
      param === "test" ||
      param === "problems" ||
      param === "formulas" ||
      param === "review"
    ) {
      return param;
    }
    return "test";
  })();

  const [activeTab, setActiveTab] = useState<ControlTab>(initialTab);

  // Sync tab when URL query changes
  useEffect(() => {
    const param = searchParams.get("tab");
    if (
      param === "test" ||
      param === "problems" ||
      param === "formulas" ||
      param === "review"
    ) {
      setActiveTab(param);
    }
  }, [searchParams]);

  // Final Test state (30 questions)
  const [singleAns, setSingleAns] = useState<Record<string, number>>({});
  const [multiAns, setMultiAns] = useState<Record<string, number[]>>({});
  const [numAns, setNumAns] = useState<Record<string, string>>({});
  const [matchAns, setMatchAns] = useState<
    Record<string, Record<number, string>>
  >({});
  const [submitted, setSubmitted] = useState(false);
  const [scorePct, setScorePct] = useState<number | null>(null);
  const [correctTotal, setCorrectTotal] = useState<number>(0);

  // Problems state (20 problems)
  const [diffFilter, setDiffFilter] = useState<"all" | ProblemDifficulty>("all");
  const [problemInputs, setProblemInputs] = useState<Record<string, string>>({});
  const [problemFeedback, setProblemFeedback] = useState<
    Record<string, "correct" | "wrong" | null>
  >({});
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>(
    {}
  );

  // Formulas filter
  const [formulaQuery, setFormulaQuery] = useState("");

  useEffect(() => {
    if (mod) {
      setPageContext({
        pageTitle: `${mod.shortTitle} — 30 тест, 20 есеп және формулалар`,
        summary: `Модуль ${mod.number}: ${questions.length} тест сұрағы, ${problems.length} есеп, ${totalFormulasCount} формула`,
      });
    }
  }, [mod, questions.length, problems.length, totalFormulasCount, setPageContext]);

  if (!mod) {
    return (
      <div className="rounded-2xl border border-outline-variant bg-surface p-8 text-center">
        <p className="text-base font-bold text-on-surface">
          {isRu ? "Модуль не найден" : "Модуль табылмады"}
        </p>
        <Link
          href="/"
          className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
        >
          {isRu ? "Вернуться на главную" : "Басты бетке оралу"}
        </Link>
      </div>
    );
  }

  // Helpers for Final Test
  const isQuestionAnswered = (q: FinalQuestion): boolean => {
    if (q.type === "single") return singleAns[q.id] !== undefined;
    if (q.type === "multiple") return (multiAns[q.id] || []).length > 0;
    if (q.type === "numeric") return (numAns[q.id] || "").trim() !== "";
    if (q.type === "match") {
      const m = matchAns[q.id] || {};
      return q.pairs.every((_, idx) => Boolean(m[idx]));
    }
    return false;
  };

  const answeredCount = questions.filter(isQuestionAnswered).length;

  const isQuestionCorrect = (q: FinalQuestion): boolean => {
    if (q.type === "single") {
      return singleAns[q.id] === q.correct;
    }
    if (q.type === "multiple") {
      const chosen = [...(multiAns[q.id] || [])].sort();
      const target = [...q.correctIndices].sort();
      return (
        chosen.length === target.length &&
        chosen.every((val, idx) => val === target[idx])
      );
    }
    if (q.type === "numeric") {
      const raw = (numAns[q.id] || "").replace(",", ".").trim();
      const val = Number(raw);
      if (!Number.isFinite(val) || raw === "") return false;
      const tol = Math.abs(q.correctValue) * ((q.tolerancePercent || 2) / 100);
      return Math.abs(val - q.correctValue) <= Math.max(tol, 1e-6);
    }
    if (q.type === "match") {
      const m = matchAns[q.id] || {};
      return q.pairs.every((pair, idx) => m[idx] === pair.right);
    }
    return false;
  };

  const handleTestSubmit = () => {
    let correctCount = 0;
    for (const q of questions) {
      if (isQuestionCorrect(q)) correctCount++;
    }
    const pct = Math.round((correctCount / Math.max(1, questions.length)) * 100);
    setCorrectTotal(correctCount);
    setScorePct(pct);
    setSubmitted(true);
    saveFinalTestScore(mod.id, pct);
  };

  const handleTestReset = () => {
    setSingleAns({});
    setMultiAns({});
    setNumAns({});
    setMatchAns({});
    setSubmitted(false);
    setScorePct(null);
    setCorrectTotal(0);
  };

  // Helpers for Problems
  const checkProblemAnswer = (p: PhysicsProblem) => {
    const raw = (problemInputs[p.id] || "").replace(",", ".").trim();
    const val = Number(raw);
    if (!Number.isFinite(val) || raw === "") {
      setProblemFeedback((prev) => ({ ...prev, [p.id]: "wrong" }));
      return;
    }
    const tol = Math.abs(p.answerValue) * ((p.tolerancePercent || 2) / 100);
    const ok = Math.abs(val - p.answerValue) <= Math.max(tol, 1e-6);
    setProblemFeedback((prev) => ({ ...prev, [p.id]: ok ? "correct" : "wrong" }));
    if (ok) {
      markProblemSolved(p.id);
    }
  };

  const solvedInMod = problems.filter((p) =>
    solvedProblems.includes(p.id)
  ).length;
  const filteredProblems =
    diffFilter === "all"
      ? problems
      : problems.filter((p) => p.difficulty === diffFilter);

  const filteredExtraFormulas = extraFormulas.filter((f) => {
    if (!formulaQuery.trim()) return true;
    const q = formulaQuery.toLowerCase();
    return (
      f.title.toLowerCase().includes(q) ||
      f.description.toLowerCase().includes(q) ||
      f.latex.toLowerCase().includes(q) ||
      f.sectionId.includes(q)
    );
  });

  const filteredBookFormulas = bookFormulas.filter((f) => {
    if (!formulaQuery.trim()) return true;
    const q = formulaQuery.toLowerCase();
    return (
      f.number.toLowerCase().includes(q) ||
      f.context.toLowerCase().includes(q) ||
      f.latex.toLowerCase().includes(q) ||
      f.sectionId.includes(q)
    );
  });

  const bestScore = Math.max(scorePct ?? 0, finalTestScores[mod.id] ?? 0);
  const passed = bestScore >= 70;

  const diffBadge = (d: ProblemDifficulty) => {
    if (d === "A") {
      return {
        label: isRu ? "A · Базовая" : "A · Негізгі",
        cls: "bg-secondary-container text-on-secondary-container",
      };
    }
    if (d === "B") {
      return {
        label: isRu ? "B · Средняя" : "B · Орташа",
        cls: "bg-primary-container text-on-primary-container",
      };
    }
    return {
      label: isRu ? "C · Сложная" : "C · Күрделі",
      cls: "bg-tertiary-container text-on-tertiary-container",
    };
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* HEADER CARD (Stitch Academic Textbook) */}
      <header className="no-print rounded-2xl border border-outline-variant bg-surface p-5 sm:p-6">
        <nav className="mb-3 flex flex-wrap items-center gap-1.5 text-[12px] text-on-surface-variant">
          <Link href="/" className="hover:text-primary hover:underline">
            {isRu ? "Главная" : "Басты бет"}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            href={`/modules/${mod.id}/${mod.sections[0].id}`}
            className="hover:text-primary hover:underline"
          >
            Модуль {mod.number}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-on-surface">
            {isRu
              ? "Тесты, задачи и формулы"
              : "Тесттер, есептер және формулалар"}
          </span>
        </nav>

        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="text-[12px] font-semibold uppercase tracking-wide text-primary">
              Модуль {mod.number} ·{" "}
              {isRu ? "Итоговый практикум" : "Модульдік бақылау және практикум"}
            </div>
            <h1 className="mt-1 text-[22px] font-bold leading-snug tracking-tight text-on-surface sm:text-[26px]">
              {isRu ? mod.titleRu : mod.title}
            </h1>
            <p className="mt-1 text-[13px] text-on-surface-variant">
              {isRu
                ? `${questions.length} тестовых заданий · ${problems.length} задач с автопроверкой (по Волькенштейну) · ${totalFormulasCount} формул`
                : `${questions.length} тест сұрағы · ${problems.length} есеп (Волькенштейн жинағынан, ±2% тексерумен) · ${totalFormulasCount} формула`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-xl border border-outline-variant bg-background px-3.5 py-2 text-center tabular-nums">
              <div className="text-[11px] font-medium text-on-surface-variant">
                {isRu ? "Лучший тест" : "Ең жоғары тест"}
              </div>
              <div
                className={`font-mono text-[18px] font-bold ${
                  passed ? "text-success" : "text-on-surface"
                }`}
              >
                {finalTestScores[mod.id] !== undefined ? `${bestScore}%` : "—"}
              </div>
            </div>

            <div className="rounded-xl border border-outline-variant bg-background px-3.5 py-2 text-center tabular-nums">
              <div className="text-[11px] font-medium text-on-surface-variant">
                {isRu ? "Решено задач" : "Шешілген есеп"}
              </div>
              <div className="font-mono text-[18px] font-bold text-secondary">
                {solvedInMod} / {problems.length}
              </div>
            </div>
          </div>
        </div>

        {/* Module quick switcher + back to reading */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant pt-4">
          <Link
            href={`/modules/${mod.id}/${mod.sections[0].id}`}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>
              {isRu
                ? "Вернуться к параграфам модуля"
                : "Модуль параграфтарына оралу"}
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-1.5">
            {bookContent.modules.map((m) => (
              <Link
                key={m.id}
                href={`/modules/${m.id}/test?tab=${activeTab}`}
                className={`rounded-lg border px-2.5 py-1 text-[12px] font-semibold transition-colors ${
                  m.id === mod.id
                    ? "border-primary/40 bg-primary-container text-on-primary-container"
                    : "border-outline-variant bg-surface text-on-surface-variant hover:border-primary hover:text-on-surface"
                }`}
              >
                Модуль {m.number}
              </Link>
            ))}
          </div>
        </div>
      </header>

      {/* 4 NAVIGATION TABS (Stitch Clean Tabs) */}
      <div className="no-print no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1">
        {[
          {
            id: "test" as ControlTab,
            label: isRu
              ? `Тесты (${questions.length})`
              : `Қорытынды тест (${questions.length})`,
            icon: ClipboardCheck,
            activeCls:
              "border-primary bg-primary text-on-primary",
          },
          {
            id: "problems" as ControlTab,
            label: isRu
              ? `Задачи (${problems.length})`
              : `Есептер жинағы (${problems.length})`,
            icon: Calculator,
            activeCls:
              "border-secondary bg-secondary text-on-secondary",
          },
          {
            id: "formulas" as ControlTab,
            label: isRu
              ? `Формулы (${totalFormulasCount})`
              : `Формулалар (${totalFormulasCount})`,
            icon: Sigma,
            activeCls:
              "border-tertiary bg-tertiary text-on-tertiary",
          },
          {
            id: "review" as ControlTab,
            label: isRu
              ? `Вопросы (${mod.reviewQuestions.length})`
              : `Бақылау сұрақтары (${mod.reviewQuestions.length})`,
            icon: FileQuestion,
            activeCls:
              "border-on-surface bg-on-surface text-surface",
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border px-4 py-2 text-[13px] font-semibold transition-colors duration-150 ${
                active
                  ? tab.activeCls
                  : "border-outline-variant bg-surface text-on-surface-variant hover:border-primary hover:text-on-surface"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ===================== TAB 1: 30 TEST QUESTIONS ===================== */}
      {activeTab === "test" && (
        <section className="space-y-5">
          {/* Progress Sticky Strip */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface px-4 py-3">
            <div className="flex items-center gap-3 text-[13px]">
              <span className="font-semibold text-on-surface">
                {isRu ? "Отвечено:" : "Жауап берілді:"}{" "}
                <span className="font-mono text-primary tabular-nums">
                  {answeredCount} / {questions.length}
                </span>
              </span>
              {submitted && scorePct !== null && (
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[12px] font-semibold tabular-nums ${
                    scorePct >= 70
                      ? "bg-success-container text-on-success-container"
                      : "bg-error-container text-on-error-container"
                  }`}
                >
                  {correctTotal} / {questions.length} ({scorePct}%)
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden h-1.5 w-32 overflow-hidden rounded-full bg-surface-variant sm:block">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-150"
                  style={{
                    width: `${Math.round(
                      (answeredCount / Math.max(1, questions.length)) * 100
                    )}%`,
                  }}
                />
              </div>
              {submitted && (
                <button
                  type="button"
                  onClick={handleTestReset}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-[12px] font-semibold text-on-surface hover:border-primary"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{isRu ? "Сбросить" : "Қайта бастау"}</span>
                </button>
              )}
            </div>
          </div>

          <div className="no-print space-y-4">
            {questions.map((q, idx) => {
              const correct = submitted ? isQuestionCorrect(q) : false;

              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-outline-variant bg-surface p-5"
                >
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <span className="inline-block rounded-md bg-surface-variant px-2 py-0.5 font-mono text-[11px] font-semibold text-primary tabular-nums">
                        {isRu ? "Вопрос" : "Сұрақ"} {idx + 1} /{" "}
                        {questions.length} ·{" "}
                        {q.type === "single"
                          ? isRu
                            ? "Один ответ"
                            : "Бір таңдау"
                          : q.type === "multiple"
                          ? isRu
                            ? "Несколько ответов"
                            : "Көп таңдау"
                          : q.type === "numeric"
                          ? isRu
                            ? "Расчёт (±2%)"
                            : "Есептеу (±2%)"
                          : isRu
                          ? "Соответствие"
                          : "Сәйкестендіру"}
                      </span>
                      <h3 className="text-justify text-[14px] font-semibold leading-relaxed text-on-surface sm:text-[15px]">
                        <MathText text={q.question} />
                      </h3>
                    </div>
                    {submitted && (
                      <span className="shrink-0">
                        {correct ? (
                          <CheckCircle2 className="h-5 w-5 text-success" />
                        ) : (
                          <XCircle className="h-5 w-5 text-error" />
                        )}
                      </span>
                    )}
                  </div>

                  {/* Single Choice */}
                  {q.type === "single" && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, oIdx) => {
                        const selected = singleAns[q.id] === oIdx;
                        const isRight = q.correct === oIdx;
                        let style =
                          "border-outline-variant bg-background text-on-surface hover:border-primary/60";
                        if (submitted) {
                          if (isRight) {
                            style =
                              "border-success bg-success-container text-on-success-container font-semibold";
                          } else if (selected && !isRight) {
                            style =
                              "border-error bg-error-container text-on-error-container";
                          }
                        } else if (selected) {
                          style =
                            "border-primary bg-primary-container font-semibold text-on-primary-container";
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={submitted}
                            onClick={() =>
                              setSingleAns((prev) => ({
                                ...prev,
                                [q.id]: oIdx,
                              }))
                            }
                            className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-left text-[13px] transition-colors ${style}`}
                          >
                            <MathText text={opt} />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Multiple Choice */}
                  {q.type === "multiple" && (
                    <div className="grid gap-2">
                      {q.options.map((opt, oIdx) => {
                        const list = multiAns[q.id] || [];
                        const checked = list.includes(oIdx);
                        const isRight = q.correctIndices.includes(oIdx);
                        let style =
                          "border-outline-variant bg-background text-on-surface hover:border-primary/60";
                        if (submitted) {
                          if (isRight) {
                            style =
                              "border-success bg-success-container text-on-success-container font-semibold";
                          } else if (checked && !isRight) {
                            style =
                              "border-error bg-error-container text-on-error-container";
                          }
                        } else if (checked) {
                          style =
                            "border-primary bg-primary-container font-semibold text-on-primary-container";
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={submitted}
                            onClick={() => {
                              setMultiAns((prev) => {
                                const cur = prev[q.id] || [];
                                const next = cur.includes(oIdx)
                                  ? cur.filter((x) => x !== oIdx)
                                  : [...cur, oIdx];
                                return { ...prev, [q.id]: next };
                              });
                            }}
                            className={`flex min-h-[44px] items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-[13px] transition-colors ${style}`}
                          >
                            <span className="grid h-4 w-4 shrink-0 place-items-center rounded border border-slate-400 bg-surface text-[11px] font-bold text-primary">
                              {checked ? "✓" : ""}
                            </span>
                            <span>
                              <MathText text={opt} />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Numeric Input (±2%) */}
                  {q.type === "numeric" && (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <input
                        type="text"
                        inputMode="decimal"
                        disabled={submitted}
                        value={numAns[q.id] || ""}
                        onChange={(e) =>
                          setNumAns((prev) => ({
                            ...prev,
                            [q.id]: e.target.value,
                          }))
                        }
                        placeholder={
                          isRu
                            ? "Введите числовое значение..."
                            : "Сандық мәнді енгізіңіз..."
                        }
                        className="w-full rounded-xl border border-outline-variant bg-background px-3.5 py-2.5 font-mono text-[13px] text-on-surface focus:border-primary focus:outline-none sm:w-60"
                      />
                      {q.unit && (
                        <span className="font-mono text-[13px] font-semibold text-on-surface-variant">
                          {q.unit}
                        </span>
                      )}
                      {submitted && !correct && (
                        <span className="rounded-lg bg-success-container px-2.5 py-1 font-mono text-[12px] font-semibold text-on-success-container">
                          {isRu ? "Ответ:" : "Дұрыс жауабы:"} {q.correctValue}{" "}
                          {q.unit}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Matching */}
                  {q.type === "match" && (
                    <div className="space-y-2.5">
                      {q.pairs.map((pair, pIdx) => {
                        const currentMap = matchAns[q.id] || {};
                        return (
                          <div
                            key={pIdx}
                            className="grid items-center gap-2 sm:grid-cols-2"
                          >
                            <div className="min-w-0 rounded-xl border border-outline-variant bg-background px-3 py-2 text-[13px] font-semibold text-primary">
                              <MathText text={pair.left} />
                            </div>
                            <select
                              disabled={submitted}
                              value={currentMap[pIdx] || ""}
                              onChange={(e) =>
                                setMatchAns((prev) => ({
                                  ...prev,
                                  [q.id]: {
                                    ...(prev[q.id] || {}),
                                    [pIdx]: e.target.value,
                                  },
                                }))
                              }
                              className="w-full min-w-0 rounded-xl border border-outline-variant bg-background px-3 py-2.5 text-[13px] text-on-surface focus:border-primary focus:outline-none"
                            >
                              <option value="">
                                {isRu
                                  ? "— Выберите соответствие —"
                                  : "— Сәйкесін таңдаңыз —"}
                              </option>
                              {q.pairs.map((optPair, oIdx) => (
                                <option key={oIdx} value={optPair.right}>
                                  {optPair.right.replace(/\$/g, "")}
                                </option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {submitted && (
                    <div
                      className={`mt-3 rounded-xl px-3.5 py-2.5 text-justify text-[13px] leading-relaxed ${
                        correct
                          ? "bg-success-container text-on-success-container"
                          : "bg-error-container text-on-error-container"
                      }`}
                    >
                      <span className="font-bold">
                        {correct
                          ? isRu
                            ? "✓ Верно! "
                            : "✓ Дұрыс! "
                          : isRu
                          ? "✕ Неверно. "
                          : "✕ Қате. "}
                      </span>
                      <MathText text={q.explanation} />
                    </div>
                  )}
                </div>
              );
            })}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {!submitted ? (
                <button
                  type="button"
                  onClick={handleTestSubmit}
                  className="min-h-[46px] w-full rounded-xl bg-primary px-6 py-3 text-[14px] font-semibold text-on-primary transition-opacity hover:opacity-90 sm:w-auto"
                >
                  {isRu
                    ? `Завершить и проверить (${answeredCount}/${questions.length})`
                    : `Қорытынды тестті аяқтау және тексеру (${answeredCount}/${questions.length})`}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleTestReset}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-outline-variant bg-surface px-5 py-3 text-[13px] font-semibold text-on-surface hover:border-primary sm:w-auto"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>
                    {isRu ? "Пройти тест заново" : "Тестті қайта тапсыру"}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Printable Academic Certificate */}
          {passed && (
            <section className="rounded-2xl border-2 border-primary/40 bg-surface p-6 sm:p-8">
              <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-tertiary-container text-tertiary">
                    <Award className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-[17px] font-bold text-on-surface">
                      {t.certificateTitle}
                    </h2>
                    <p className="text-[12px] text-on-surface-variant">
                      {isRu
                        ? "Заполните ФИО и группу, затем распечатайте или сохраните в PDF"
                        : "Аты-жөніңіз бен тобыңызды толтырып, PDF-есепті басып шығарыңыз"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-primary px-4 py-2 text-[13px] font-semibold text-on-primary hover:opacity-90"
                >
                  <Printer className="h-4 w-4" />
                  <span>
                    {isRu
                      ? "Скачать PDF / Печать"
                      : "PDF жүктеу / Басып шығару"}
                  </span>
                </button>
              </div>

              <div className="no-print mb-5 grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={studentInfo.fullName}
                  onChange={(e) =>
                    setStudentInfo({
                      ...studentInfo,
                      fullName: e.target.value,
                    })
                  }
                  placeholder={
                    isRu
                      ? "ФИО студента..."
                      : "Студенттің толық аты-жөні (ТАӘ)..."
                  }
                  className="rounded-xl border border-outline-variant bg-background px-3.5 py-2.5 text-[13px] text-on-surface focus:border-primary focus:outline-none"
                />
                <input
                  type="text"
                  value={studentInfo.group}
                  onChange={(e) =>
                    setStudentInfo({ ...studentInfo, group: e.target.value })
                  }
                  placeholder={
                    isRu
                      ? "Группа / Специальность (напр. ФМ-23-1)..."
                      : "Тобы / Мамандығы (мысалы: ФМ-23-1)..."
                  }
                  className="rounded-xl border border-outline-variant bg-background px-3.5 py-2.5 text-[13px] text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div className="rounded-xl border border-outline-variant bg-background p-6 text-center">
                <div className="text-[11px] font-bold uppercase tracking-widest text-primary">
                  Қорқыт Ата атындағы Қызылорда университеті · ОПТИКА КУРСЫ
                </div>
                <h3 className="mt-2 text-[22px] font-extrabold tracking-tight text-on-surface">
                  СЕРТИФИКАТ / ЕСЕП
                </h3>
                <p className="mt-3 text-[14px] text-on-surface">
                  Студент:{" "}
                  <strong className="font-bold">
                    {studentInfo.fullName || "________________________________"}
                  </strong>{" "}
                  (Топ: <strong>{studentInfo.group || "________"}</strong>)
                </p>
                <p className="mt-2 text-[14px] text-on-surface-variant">
                  «{mod.title}» модулі бойынша 30 сұрақтық қорытынды тесттен{" "}
                  <strong className="font-mono text-success">
                    {bestScore}%
                  </strong>{" "}
                  жинады (шешілген есептер:{" "}
                  <strong className="font-mono text-secondary">
                    {solvedInMod} / {problems.length}
                  </strong>
                  ).
                </p>
              </div>
            </section>
          )}
        </section>
      )}

      {/* ===================== TAB 2: 20 PHYSICS PROBLEMS ===================== */}
      {activeTab === "problems" && (
        <section className="no-print space-y-5">
          {/* Summary + Difficulty Filter Bar */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-outline-variant bg-surface p-4 sm:flex-row sm:items-center">
            <div>
              <div className="text-[14px] font-bold text-on-surface">
                {isRu
                  ? `Сборник задач по модулю ${mod.number} (В.С. Волькенштейн)`
                  : `Модуль ${mod.number} — Есептер жинағы (В.С. Волькенштейн)`}
              </div>
              <p className="mt-0.5 text-[12px] text-on-surface-variant">
                {isRu
                  ? `Решено ${solvedInMod} из ${problems.length} задач. Введите числовой ответ (±2% точность) или откройте пошаговое решение.`
                  : `${problems.length} есептің ${solvedInMod}-і шешілді. Сандық жауапты енгізіп тексеріңіз (±2% дәлдік) немесе қадамдық шешуін қараңыз.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: `${isRu ? "Все" : "Барлығы"} (${problems.length})` },
                  {
                    id: "A",
                    label: `A (${problems.filter((p) => p.difficulty === "A").length})`,
                  },
                  {
                    id: "B",
                    label: `B (${problems.filter((p) => p.difficulty === "B").length})`,
                  },
                  {
                    id: "C",
                    label: `C (${problems.filter((p) => p.difficulty === "C").length})`,
                  },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setDiffFilter(f.id)}
                  className={`rounded-full border px-3 py-1 text-[12px] font-semibold transition-colors ${
                    diffFilter === f.id
                      ? "border-secondary/40 bg-secondary-container text-on-secondary-container"
                      : "border-outline-variant bg-background text-on-surface-variant hover:border-secondary"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Problem Cards */}
          <div className="space-y-4">
            {filteredProblems.map((p) => {
              const solved = solvedProblems.includes(p.id);
              const fb = problemFeedback[p.id];
              const showHint = Boolean(openHints[p.id]);
              const showSol = Boolean(openSolutions[p.id]);
              const badge = diffBadge(p.difficulty);

              return (
                <div
                  key={p.id}
                  className={`rounded-2xl border bg-surface p-5 transition-colors ${
                    solved
                      ? "border-success/50"
                      : "border-outline-variant"
                  }`}
                >
                  {/* Top Badges Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-surface-variant px-2 py-0.5 font-mono text-[12px] font-bold text-on-surface tabular-nums">
                        {isRu ? `Задача № ${p.number}` : `Есеп № ${p.number}`}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                      <span className="rounded-md border border-outline-variant bg-background px-2 py-0.5 text-[11px] font-medium text-on-surface-variant">
                        {p.sourceRef}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/modules/${mod.id}/${p.sectionId}`}
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>§ {p.sectionId}</span>
                      </Link>
                      {solved && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-success-container px-2.5 py-0.5 text-[11px] font-semibold text-on-success-container">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{isRu ? "Решено" : "Шешілді"}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Statement */}
                  <h3 className="mt-3 text-[16px] font-bold text-on-surface">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-justify hyphens-auto text-[14px] leading-[1.7] text-on-surface sm:text-[15px]">
                    <MathText text={p.statement} />
                  </p>

                  {/* Given Chips */}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="text-[12px] font-semibold text-on-surface-variant">
                      {isRu ? "Дано:" : "Берілгені:"}
                    </span>
                    {p.given.map((g, gIdx) => (
                      <span
                        key={gIdx}
                        className="rounded-lg border border-outline-variant bg-background px-2.5 py-1 text-[12px] text-on-surface"
                      >
                        <MathText text={g} />
                      </span>
                    ))}
                  </div>

                  {/* Interactive Answer Check Bar */}
                  <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-outline-variant/80 pt-4">
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={problemInputs[p.id] || ""}
                        onChange={(e) => {
                          setProblemInputs((prev) => ({
                            ...prev,
                            [p.id]: e.target.value,
                          }));
                          if (problemFeedback[p.id]) {
                            setProblemFeedback((prev) => ({
                              ...prev,
                              [p.id]: null,
                            }));
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") checkProblemAnswer(p);
                        }}
                        placeholder={
                          isRu ? "Ваш ответ..." : "Жауабыңызды жазыңыз..."
                        }
                        className="min-h-[40px] w-40 rounded-xl border border-outline-variant bg-background px-3 py-2 font-mono text-[13px] text-on-surface focus:border-secondary focus:outline-none sm:w-48"
                      />
                      {p.unit && (
                        <span className="font-mono text-[13px] font-semibold text-on-surface-variant">
                          {p.unit}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => checkProblemAnswer(p)}
                        className="min-h-[40px] rounded-xl bg-secondary px-4 py-2 text-[13px] font-semibold text-on-secondary transition-opacity hover:opacity-90"
                      >
                        {isRu ? "Проверить" : "Тексеру"}
                      </button>
                    </div>

                    {/* Action toggles: Formula hint, Full Solution, Ask AI */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenHints((prev) => ({
                            ...prev,
                            [p.id]: !prev[p.id],
                          }))
                        }
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-outline-variant bg-background px-3 py-1.5 text-[12px] font-semibold text-tertiary hover:border-tertiary"
                      >
                        <Sigma className="h-3.5 w-3.5" />
                        <span>{isRu ? "Формула" : "Формуласы"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setOpenSolutions((prev) => ({
                            ...prev,
                            [p.id]: !prev[p.id],
                          }))
                        }
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-outline-variant bg-background px-3 py-1.5 text-[12px] font-semibold text-on-surface hover:border-primary hover:text-primary"
                      >
                        {showSol ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {showSol
                            ? isRu
                              ? "Скрыть решение"
                              : "Шешуін жасыру"
                            : isRu
                            ? "Решение и ответ"
                            : "Шешуі мен жауабы"}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          askAiAbout(
                            `Модуль ${mod.number}, Есеп № ${p.number} (${p.sourceRef} — ${p.title}):\n${p.statement}\nОсы есепті қалай шығару керектігін қадам-қадаммен түсіндіріп берші.`
                          )
                        }
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-primary/30 bg-primary-container px-3 py-1.5 text-[12px] font-semibold text-on-primary-container hover:opacity-90"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Зерде AI</span>
                      </button>
                    </div>
                  </div>

                  {/* Feedback Banner */}
                  {fb === "correct" && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-success-container px-3.5 py-2 text-[13px] font-semibold text-on-success-container">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        {isRu
                          ? `Верно! Ответ: ${p.answerDisplay} ${p.unit}`
                          : `Дұрыс! Жауабы: ${p.answerDisplay} ${p.unit}`}
                      </span>
                    </div>
                  )}
                  {fb === "wrong" && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-error-container px-3.5 py-2 text-[13px] font-semibold text-on-error-container">
                      <XCircle className="h-4 w-4 shrink-0" />
                      <span>
                        {isRu
                          ? "Не совсем точно (±2%). Проверьте единицы СИ или откройте подсказку."
                          : "Дәл емес (±2% шегінен тыс). Өлшем бірліктерін тексеріңіз немесе «Формуласы» батырмасын қараңыз."}
                      </span>
                    </div>
                  )}

                  {/* Formula Hint Box */}
                  {showHint && (
                    <div className="mt-3 rounded-xl border border-tertiary/30 bg-tertiary-container/40 px-4 py-3">
                      <div className="text-[11px] font-bold uppercase tracking-wide text-tertiary">
                        {isRu ? "Рабочая формула" : "Есептеу формуласы"}
                      </div>
                      <div className="mt-1.5 overflow-x-auto text-on-surface">
                        <MathFormula latex={p.formulaLatex} displayMode />
                      </div>
                    </div>
                  )}

                  {/* Full Step-by-Step Solution Box */}
                  {showSol && (
                    <div className="mt-3 space-y-2.5 rounded-xl border border-outline-variant bg-background p-4">
                      <div className="text-[12px] font-bold uppercase tracking-wide text-primary">
                        {isRu ? "Пошаговое решение" : "Қадамдық шешуі"}
                      </div>
                      <div className="overflow-x-auto rounded-lg border border-outline-variant bg-surface px-3 py-2 text-center">
                        <MathFormula latex={p.formulaLatex} displayMode />
                      </div>
                      <ol className="list-decimal space-y-1.5 pl-5 text-justify text-[13px] leading-relaxed text-on-surface sm:text-[14px]">
                        {p.solutionSteps.map((step, sIdx) => (
                          <li key={sIdx}>
                            <MathText text={step} />
                          </li>
                        ))}
                      </ol>
                      <div className="border-t border-outline-variant pt-2.5 font-mono text-[13px] font-bold text-success">
                        {isRu ? "Ответ:" : "Жауабы:"} {p.answerDisplay}{" "}
                        {p.unit}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ===================== TAB 3: MODULE FORMULAS ===================== */}
      {activeTab === "formulas" && (
        <section className="no-print space-y-6">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute top-3 left-3.5 h-4 w-4 text-on-surface-variant" />
            <input
              type="text"
              value={formulaQuery}
              onChange={(e) => setFormulaQuery(e.target.value)}
              placeholder={
                isRu
                  ? "Поиск формулы по названию, номеру или параграфу..."
                  : "Формула атауы, нөмірі немесе параграф бойынша іздеу..."
              }
              className="w-full rounded-xl border border-outline-variant bg-surface py-2.5 pr-4 pl-10 text-[13px] text-on-surface placeholder-on-surface-variant focus:border-primary focus:outline-none"
            />
          </div>

          {/* Part A: Curated Problem-Solving Formulas (Volkenstein) */}
          {filteredExtraFormulas.length > 0 && (
            <div className="space-y-3">
              <div>
                <h2 className="text-[17px] font-bold text-on-surface">
                  {isRu
                    ? `Основные расчётные формулы (В.С. Волькенштейн)`
                    : `Есеп шығаруға арналған негізгі формулалар (В.С. Волькенштейн)`}
                </h2>
                <p className="text-[12px] text-on-surface-variant">
                  {isRu
                    ? "Ключевые формулы для решения 20 задач этого модуля"
                    : "Осы модульдің 20 есебін шығаруға қажетті жинақталған формулалар"}
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {filteredExtraFormulas.map((f) => (
                  <div
                    key={f.id}
                    className="flex flex-col justify-between rounded-2xl border border-outline-variant bg-surface p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-tertiary-container px-2.5 py-0.5 text-[11px] font-semibold text-on-tertiary-container">
                          {f.source}
                        </span>
                        <Link
                          href={`/modules/${f.moduleId}/${f.sectionId}`}
                          className="font-mono text-[12px] font-semibold text-on-surface-variant hover:text-primary hover:underline"
                        >
                          § {f.sectionId}
                        </Link>
                      </div>

                      <h3 className="mt-2.5 text-[14px] font-bold text-on-surface">
                        {f.title}
                      </h3>

                      <div className="my-3.5 flex min-h-[54px] items-center justify-center overflow-x-auto rounded-xl border border-outline-variant bg-background px-3 py-2 text-on-surface">
                        <MathFormula latex={f.latex} displayMode />
                      </div>

                      <p className="text-justify text-[12px] leading-relaxed text-on-surface-variant">
                        {f.description}
                      </p>
                      {f.units && (
                        <div className="mt-2 font-mono text-[11px] font-medium text-secondary">
                          {isRu ? "Единицы:" : "Өлшем бірліктері:"} {f.units}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-end border-t border-outline-variant/70 pt-3">
                      <button
                        type="button"
                        onClick={() =>
                          askAiAbout(
                            `«${f.title}» формуласын түсіндіріп, мысал есеп келтірші: $$${f.latex}$$`
                          )
                        }
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{t.askAi}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Part B: Numbered Textbook Formulas */}
          {filteredBookFormulas.length > 0 && (
            <div className="space-y-3">
              <div>
                <h2 className="text-[17px] font-bold text-on-surface">
                  {isRu
                    ? `Нумерованные формулы учебника (${filteredBookFormulas.length})`
                    : `Оқулықтағы нөмірленген формулалар (${filteredBookFormulas.length})`}
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredBookFormulas.map((f, idx) => (
                  <div
                    key={`${f.number}-${idx}`}
                    className="flex flex-col justify-between rounded-2xl border border-outline-variant bg-surface p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[12px] font-bold text-primary">
                          Формула ({f.number})
                        </span>
                        <Link
                          href={`/modules/${f.moduleId}/${f.sectionId}`}
                          className="font-mono text-[12px] font-semibold text-on-surface-variant hover:text-primary hover:underline"
                        >
                          § {f.sectionId}
                        </Link>
                      </div>

                      <div className="my-3 flex min-h-[50px] items-center justify-center overflow-x-auto px-1 text-on-surface">
                        <MathFormula latex={f.latex} displayMode />
                      </div>

                      <p className="line-clamp-3 text-justify text-[12px] leading-relaxed text-on-surface-variant">
                        {f.context}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-outline-variant/70 pt-2.5">
                      <Link
                        href={`/modules/${f.moduleId}/${f.sectionId}`}
                        className="text-[12px] font-semibold text-on-surface-variant hover:text-primary"
                      >
                        {isRu ? "К параграфу →" : "Параграфқа →"}
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          askAiAbout(
                            `Оқулықтағы (${f.number}) формуласын (§ ${f.sectionId}) түсіндіріп берші: $$${f.latex}$$`
                          )
                        }
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{t.askAi}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ===================== TAB 4: OPEN REVIEW QUESTIONS ===================== */}
      {activeTab === "review" && (
        <section
          id="review"
          className="no-print space-y-4 rounded-2xl border border-outline-variant bg-surface p-5 sm:p-6"
        >
          <div className="flex items-center gap-2.5">
            <FileQuestion className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-[17px] font-bold text-on-surface">
                {t.reviewQuestionsTitle} ({mod.reviewQuestions.length})
              </h2>
              <p className="text-[12px] text-on-surface-variant">
                {isRu
                  ? `Напишите развёрнутый ответ и нажмите «${t.checkWithAi}» для проверки.`
                  : `Оқулықтағы тарау соңындағы ашық сұрақтарға жауап жазып, «${t.checkWithAi}» батырмасымен тексеріңіз.`}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {mod.reviewQuestions.map((rq, idx) => {
              const key = `${mod.id}-rq-${idx}`;
              const answerVal = reviewAnswers[key] || "";
              return (
                <div
                  key={key}
                  className="rounded-xl border border-outline-variant bg-background p-4"
                >
                  <p className="mb-2 text-justify text-[13px] font-bold text-on-surface sm:text-[14px]">
                    {idx + 1}. {rq}
                  </p>
                  <textarea
                    rows={2}
                    value={answerVal}
                    onChange={(e) => saveReviewAnswer(key, e.target.value)}
                    placeholder={
                      isRu
                        ? "Напишите ваш ответ здесь..."
                        : "Өз жауабыңызды осында жазыңыз..."
                    }
                    className="w-full rounded-xl border border-outline-variant bg-surface p-3 text-[13px] text-on-surface placeholder-on-surface-variant focus:border-primary focus:outline-none"
                  />
                  <div className="mt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        askAiAbout(
                          `Бақылау сұрағы (${mod.shortTitle}): «${rq}»\nМенің жауабым: «${
                            answerVal.trim() ||
                            "(жауап әлі жазылмады, бағыт берші)"
                          }».\nОқулық бойынша менің жауабымды тексеріп, қателерімді немесе толықтыру керек тұстарын түсіндіріп берші.`
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary-container px-3 py-1.5 text-[12px] font-semibold text-on-primary-container transition-opacity hover:opacity-90"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{t.checkWithAi}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ModuleTestPage({
  params,
}: {
  params: Promise<{ moduleId: string }>;
}) {
  const { moduleId } = use(params);
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl rounded-2xl border border-outline-variant bg-surface p-8 text-center text-sm text-on-surface-variant">
          Жүктелуде...
        </div>
      }
    >
      <ModuleControlContent moduleId={moduleId} />
    </Suspense>
  );
}
