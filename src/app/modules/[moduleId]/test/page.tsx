"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import bookContent from "@/data/bookContent.json";
import { MODULE_FINAL_TESTS, FinalQuestion } from "@/data/testsData";
import { useApp } from "@/context/AppContext";
import {
  Award,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Sparkles,
  Printer,
  FileQuestion,
  Lock,
} from "lucide-react";

export default function ModuleTestPage({
  params,
}: {
  params: Promise<{ moduleId: string }>;
}) {
  const { moduleId } = use(params);
  const {
    t,
    finalTestScores,
    saveFinalTestScore,
    isModuleUnlocked,
    reviewAnswers,
    saveReviewAnswer,
    studentInfo,
    setStudentInfo,
    askAiAbout,
    setPageContext,
  } = useApp();

  const mod = bookContent.modules.find((m) => m.id === moduleId);
  const questions: FinalQuestion[] = MODULE_FINAL_TESTS[moduleId] || [];

  const [singleAns, setSingleAns] = useState<Record<string, number>>({});
  const [multiAns, setMultiAns] = useState<Record<string, number[]>>({});
  const [numAns, setNumAns] = useState<Record<string, string>>({});
  const [matchAns, setMatchAns] = useState<Record<string, Record<number, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [scorePct, setScorePct] = useState<number | null>(null);

  useEffect(() => {
    if (mod) {
      setPageContext({
        pageTitle: `${mod.shortTitle} — Қорытынды тест және бақылау сұрақтары`,
        summary: `Модуль ${mod.number}: 15 сұрақ (70% шекті балл) және ${mod.reviewQuestions.length} бақылау сұрағы`,
      });
    }
  }, [mod, setPageContext]);

  if (!mod) {
    return (
      <div className="p-8 text-center">
        <p>Модуль табылмады</p>
        <Link href="/" className="text-sky-600 underline">
          Басты бетке оралу
        </Link>
      </div>
    );
  }

  if (!isModuleUnlocked(mod.id)) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-amber-500/40 bg-amber-50 p-8 text-center">
        <Lock className="mx-auto mb-3 h-10 w-10 text-amber-600" />
        <h1 className="text-xl font-bold text-slate-900">{mod.title}</h1>
        <p className="mt-2 text-sm text-amber-900">{t.lockedHint}</p>
        <Link
          href="/"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Модульдерге қайту
        </Link>
      </div>
    );
  }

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

  const handleSubmit = () => {
    let correctCount = 0;
    for (const q of questions) {
      if (isQuestionCorrect(q)) correctCount++;
    }
    const pct = Math.round((correctCount / Math.max(1, questions.length)) * 100);
    setScorePct(pct);
    setSubmitted(true);
    saveFinalTestScore(mod.id, pct);
  };

  const bestScore = Math.max(scorePct ?? 0, finalTestScores[mod.id] ?? 0);
  const passed = bestScore >= 70;

  return (
    <div className="mx-auto max-w-4xl space-y-6 sm:space-y-10">
      {/* Header */}
      <div className="no-print rounded-2xl border border-slate-200 bg-white shadow-sm p-4 sm:p-6">
        <Link
          href={`/modules/${mod.id}/${mod.sections[0].id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Модуль параграфтарына оралу
        </Link>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              {mod.title} — Қорытынды бақылау
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              15 сұрақ: бір жауапты, көп жауапты, есептеу есептері (±2% дәлдікпен) және формулаларды сәйкестендіру. Келесі модульді ашу шегі: 70%.
            </p>
          </div>
          {finalTestScores[mod.id] !== undefined && (
            <div
              className={`rounded-xl border px-4 py-2 text-center ${
                passed
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700"
                  : "border-amber-500/40 bg-amber-500/15 text-amber-800"
              }`}
            >
              <div className="text-xs font-semibold">Ең жоғары нәтиже</div>
              <div className="text-xl font-extrabold">{bestScore}%</div>
            </div>
          )}
        </div>
      </div>

      {/* 15 Final Test Questions */}
      <section className="no-print space-y-5">
        {questions.map((q, idx) => {
          const correct = submitted ? isQuestionCorrect(q) : false;

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-600">
                    Сұрақ {idx + 1} / {questions.length} ·{" "}
                    {q.type === "single"
                      ? "Бір таңдау"
                      : q.type === "multiple"
                      ? "Көп таңдау"
                      : q.type === "numeric"
                      ? "Есептеу (±2%)"
                      : "Сәйкестендіру"}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">
                    {q.question}
                  </h3>
                </div>
                {submitted && (
                  <span className="shrink-0">
                    {correct ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-rose-600" />
                    )}
                  </span>
                )}
              </div>

              {/* Single Choice */}
              {q.type === "single" && (
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oIdx) => {
                    const selected = singleAns[q.id] === oIdx;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setSingleAns((prev) => ({ ...prev, [q.id]: oIdx }))
                        }
                        className={`rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                          selected
                            ? "border-sky-500 bg-sky-500/20 font-semibold text-sky-900"
                            : "border-slate-200 bg-slate-50/90 text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        {opt}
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
                        className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                          checked
                            ? "border-sky-500 bg-sky-500/20 font-semibold text-sky-900"
                            : "border-slate-200 bg-slate-50/90 text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <span className="grid h-4 w-4 place-items-center rounded border border-slate-600 text-[10px]">
                          {checked ? "✓" : ""}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Numeric Input (±2%) */}
              {q.type === "numeric" && (
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <input
                    type="text"
                    inputMode="decimal"
                    disabled={submitted}
                    value={numAns[q.id] || ""}
                    onChange={(e) =>
                      setNumAns((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Сандық мәнді енгізіңіз..."
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 focus:border-sky-500 focus:outline-none sm:w-56"
                  />
                  {q.unit && (
                    <span className="text-xs font-semibold text-slate-500">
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
                        <div className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-sky-700">
                          {pair.left}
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
                          className="w-full min-w-0 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
                        >
                          <option value="">— Сәйкесін таңдаңыз —</option>
                          {q.pairs.map((optPair, oIdx) => (
                            <option key={oIdx} value={optPair.right}>
                              {optPair.right}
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
                  className={`mt-3 rounded-xl px-3.5 py-2 text-xs ${
                    correct
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {correct ? "✓ Дұрыс! " : "✕ Қате. "}
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}

        <div className="flex flex-wrap items-center gap-4">
          {!submitted ? (
            <button
              type="button"
              onClick={handleSubmit}
              className="w-full rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 transition hover:opacity-95 active:scale-[0.99] sm:w-auto sm:py-3"
            >
              Қорытынды тестті аяқтау және тексеру
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setScorePct(null);
              }}
              className="w-full rounded-xl border border-slate-300 bg-slate-100 px-5 py-3 text-xs font-bold text-slate-900 hover:border-sky-500 sm:w-auto sm:py-2.5"
            >
              Тестті қайта тапсыру
            </button>
          )}
        </div>
      </section>

      {/* Printable Certificate / Report Section */}
      {passed && (
        <section className="rounded-3xl border-2 border-sky-500/50 bg-gradient-to-br from-sky-50 via-white to-amber-50 p-6 sm:p-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Award className="h-8 w-8 text-amber-600" />
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {t.certificateTitle}
                </h2>
                <p className="text-xs text-slate-500">
                  Аты-жөніңіз бен тобыңызды толтырып, PDF-есепті жүктеп / басып шығарыңыз
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
            >
              <Printer className="h-4 w-4" />
              <span>PDF жүктеу / Басып шығару</span>
            </button>
          </div>

          <div className="no-print mb-6 grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={studentInfo.fullName}
              onChange={(e) =>
                setStudentInfo({ ...studentInfo, fullName: e.target.value })
              }
              placeholder="Студенттің толық аты-жөні (ФИО)..."
              className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900"
            />
            <input
              type="text"
              value={studentInfo.group}
              onChange={(e) =>
                setStudentInfo({ ...studentInfo, group: e.target.value })
              }
              placeholder="Тобы / Мамандығы (мысалы: ФМ-23-1)..."
              className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900"
            />
          </div>

          <div className="rounded-2xl border border-slate-300 bg-slate-50 p-6 text-center">
            <div className="text-xs font-bold uppercase tracking-widest text-sky-600">
              Қорқыт Ата атындағы Қызылорда университеті · ОПТИКА КУРСЫ
            </div>
            <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
              СЕРТИФИКАТ / ЕСЕП
            </h3>
            <p className="mt-2 text-sm text-slate-700">
              Студент:{" "}
              <strong className="text-slate-900">
                {studentInfo.fullName || "________________________________"}
              </strong>{" "}
              (Топ: <strong>{studentInfo.group || "________"}</strong>)
            </p>
            <p className="mt-2 text-sm text-slate-700">
              «{mod.title}» модулін сәтті меңгеріп, қорытынды тесттен{" "}
              <strong className="text-emerald-600">{bestScore}%</strong> жинады.
            </p>
          </div>
        </section>
      )}

      {/* Open Review Questions (Бақылау сұрақтары) with AI Check */}
      <section
        id="review"
        className="no-print space-y-4 rounded-2xl border border-slate-200 bg-white shadow-sm p-6"
      >
        <div className="flex items-center gap-2.5">
          <FileQuestion className="h-5 w-5 text-sky-600" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t.reviewQuestionsTitle} ({mod.reviewQuestions.length})
            </h2>
            <p className="text-xs text-slate-500">
              Оқулықтағы тарау соңындағы ашық сұрақтарға жауап жазып, «{t.checkWithAi}» батырмасымен тексеріңіз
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
                className="rounded-xl border border-slate-200 bg-slate-50/90 p-4"
              >
                <p className="mb-2 text-xs font-bold text-slate-800 sm:text-sm">
                  {idx + 1}. {rq}
                </p>
                <textarea
                  rows={2}
                  value={answerVal}
                  onChange={(e) => saveReviewAnswer(key, e.target.value)}
                  placeholder="Өз жауабыңызды осында жазыңыз..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-900 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                />
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      askAiAbout(
                        `Бақылау сұрағы (${mod.shortTitle}): «${rq}»\nМенің жауабым: «${
                          answerVal.trim() || "(жауап әлі жазылмады, бағыт берші)"
                        }».\nОқулық бойынша менің жауабымды тексеріп, қателерімді немесе толықтыру керек тұстарын түсіндіріп берші.`
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-500/25"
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
    </div>
  );
}

