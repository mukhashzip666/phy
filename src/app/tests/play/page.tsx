"use client";

import React, { useState, useEffect, useMemo, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { MathText } from "@/components/MathText";
import {
  CustomTest,
  CustomQuestion,
  decodeTestFromToken,
  generateId,
} from "@/lib/customTests";
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  XCircle,
  Award,
  Printer,
  Copy,
  Check,
  RotateCcw,
  BookmarkPlus,
  Play,
  Send,
} from "lucide-react";

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatTimer(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function PlayTestInner() {
  const searchParams = useSearchParams();
  const idParam = searchParams.get("id");
  const dataParam = searchParams.get("d");

  const {
    lang,
    customTests,
    saveCustomTest,
    saveCustomTestAttempt,
    studentInfo,
    setStudentInfo,
    setPageContext,
  } = useApp();

  const isRu = lang === "ru";

  const [loading, setLoading] = useState(true);
  const [test, setTest] = useState<CustomTest | null>(null);
  const [isSharedLink, setIsSharedLink] = useState(false);
  const [savedCopy, setSavedCopy] = useState(false);

  // Test execution state
  const [phase, setPhase] = useState<"intro" | "active" | "result">("intro");
  const [orderedQuestions, setOrderedQuestions] = useState<CustomQuestion[]>([]);
  const [matchOptionsMap, setMatchOptionsMap] = useState<Record<string, string[]>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  // User answers
  const [singleAns, setSingleAns] = useState<Record<string, number>>({});
  const [multiAns, setMultiAns] = useState<Record<string, number[]>>({});
  const [numAns, setNumAns] = useState<Record<string, string>>({});
  const [matchAns, setMatchAns] = useState<Record<string, Record<number, string>>>({});

  // Result summary
  const [resultData, setResultData] = useState<{
    scorePct: number;
    correctCount: number;
    totalCount: number;
    earnedPoints: number;
    totalPoints: number;
    passed: boolean;
    completedAt: number;
  } | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Load test from URL hash/query or localStorage context
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      let token = dataParam || "";
      if (!token && typeof window !== "undefined") {
        const hash = window.location.hash || "";
        const match = hash.match(/(?:^|[#&])d=([^&]+)/);
        if (match) {
          token = decodeURIComponent(match[1]);
        }
      }

      if (token) {
        const decoded = await decodeTestFromToken(token);
        if (!cancelled) {
          setTest(decoded);
          setIsSharedLink(true);
          setLoading(false);
        }
        return;
      }

      if (idParam) {
        const found = customTests.find((t) => t.id === idParam) || null;
        if (!cancelled) {
          setTest(found);
          setIsSharedLink(false);
          setLoading(false);
        }
        return;
      }

      if (!cancelled) {
        setTest(null);
        setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [idParam, dataParam, customTests]);

  useEffect(() => {
    if (test) {
      setPageContext({
        pageTitle: test.title,
        summary: `${test.questions.length} сұрақ, шекті балл: ${test.passPercent}%`,
      });
    }
  }, [test, setPageContext]);

  const isQuestionCorrect = useCallback(
    (q: CustomQuestion): boolean => {
      if (q.type === "single") {
        return singleAns[q.id] === (q.correct ?? 0);
      }
      if (q.type === "multiple") {
        const chosen = [...(multiAns[q.id] || [])].sort((a, b) => a - b);
        const target = [...(q.correctIndices || [])].sort((a, b) => a - b);
        return (
          chosen.length === target.length &&
          chosen.every((val, idx) => val === target[idx])
        );
      }
      if (q.type === "numeric") {
        const raw = (numAns[q.id] || "").replace(",", ".").trim();
        const val = Number(raw);
        if (!Number.isFinite(val) || raw === "") return false;
        const target = q.correctValue ?? 0;
        const tol = Math.abs(target) * ((q.tolerancePercent ?? 2) / 100);
        return Math.abs(val - target) <= Math.max(tol, 1e-6);
      }
      if (q.type === "match") {
        const m = matchAns[q.id] || {};
        const pairs = q.pairs || [];
        return pairs.length > 0 && pairs.every((pair, idx) => m[idx] === pair.right);
      }
      return false;
    },
    [singleAns, multiAns, numAns, matchAns]
  );

  const handleFinish = useCallback(() => {
    if (!test) return;
    let correctCount = 0;
    let earnedPoints = 0;
    let totalPoints = 0;

    for (const q of orderedQuestions) {
      const pts = q.points ?? 1;
      totalPoints += pts;
      if (isQuestionCorrect(q)) {
        correctCount++;
        earnedPoints += pts;
      }
    }

    const scorePct = Math.round((earnedPoints / Math.max(1, totalPoints)) * 100);
    const passed = scorePct >= test.passPercent;
    const completedAt = Date.now();

    const summary = {
      scorePct,
      correctCount,
      totalCount: orderedQuestions.length,
      earnedPoints,
      totalPoints,
      passed,
      completedAt,
    };

    setResultData(summary);
    setPhase("result");

    saveCustomTestAttempt({
      id: generateId("att"),
      testId: test.id,
      testTitle: test.title,
      studentName: studentInfo.fullName.trim() || (isRu ? "Ученик" : "Оқушы"),
      studentGroup: studentInfo.group.trim() || "—",
      ...summary,
    });
  }, [test, orderedQuestions, isQuestionCorrect, saveCustomTestAttempt, studentInfo, isRu]);

  // Countdown Timer Effect
  useEffect(() => {
    if (phase !== "active" || !test || test.timeLimitMin <= 0) return;
    if (secondsLeft <= 0) {
      handleFinish();
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, test, secondsLeft, handleFinish]);

  const startTest = () => {
    if (!test) return;
    const qs = test.shuffleQuestions
      ? shuffleArray(test.questions)
      : [...test.questions];
    const mMap: Record<string, string[]> = {};
    for (const q of qs) {
      if (q.type === "match" && q.pairs) {
        mMap[q.id] = shuffleArray(q.pairs.map((p) => p.right));
      }
    }
    setOrderedQuestions(qs);
    setMatchOptionsMap(mMap);
    setSingleAns({});
    setMultiAns({});
    setNumAns({});
    setMatchAns({});
    setResultData(null);
    setCopiedSummary(false);
    setSecondsLeft(test.timeLimitMin > 0 ? test.timeLimitMin * 60 : 0);
    setPhase("active");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const answeredCount = useMemo(() => {
    return orderedQuestions.filter((q) => {
      if (q.type === "single") return singleAns[q.id] !== undefined;
      if (q.type === "multiple") return (multiAns[q.id]?.length || 0) > 0;
      if (q.type === "numeric") return Boolean((numAns[q.id] || "").trim());
      if (q.type === "match") {
        const m = matchAns[q.id] || {};
        return (q.pairs || []).every((_, idx) => Boolean(m[idx]));
      }
      return false;
    }).length;
  }, [orderedQuestions, singleAns, multiAns, numAns, matchAns]);

  const buildShareResultText = () => {
    if (!test || !resultData) return "";
    const statusText = resultData.passed
      ? isRu
        ? "СДАНО ✅"
        : "ӨТТІ ✅"
      : isRu
      ? "НЕ СДАНО ❌"
      : "ӨТПЕДІ ❌";
    return [
      `📊 ${test.title}`,
      `${isRu ? "Ученик" : "Оқушы"}: ${studentInfo.fullName || "—"} (${studentInfo.group || "—"})`,
      `${isRu ? "Результат" : "Нәтиже"}: ${resultData.scorePct}% (${resultData.earnedPoints}/${resultData.totalPoints} ${isRu ? "б." : "ұпай"}, ${resultData.correctCount}/${resultData.totalCount} ${isRu ? "верно" : "дұрыс"})`,
      `${isRu ? "Статус" : "Мәртебе"}: ${statusText}`,
      `${isRu ? "Дата" : "Күні"}: ${new Date(resultData.completedAt).toLocaleString()}`,
    ].join("\n");
  };

  const copyResultForTeacher = async () => {
    try {
      await navigator.clipboard.writeText(buildShareResultText());
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm">
        {isRu ? "Загрузка теста..." : "Тест жүктелуде..."}
      </div>
    );
  }

  if (!test) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-base font-bold text-slate-900">
          {isRu ? "Тест не найден или ссылка повреждена" : "Тест табылмады немесе сілтеме қате"}
        </p>
        <p className="mt-1.5 text-xs text-slate-500">
          {isRu
            ? "Попросите учителя прислать ссылку заново или откройте список тестов."
            : "Мұғалімнен сілтемені қайта сұраңыз немесе тесттер тізіміне өтіңіз."}
        </p>
        <Link
          href="/tests"
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isRu ? "К списку тестов" : "Тесттер тізіміне оралу"}</span>
        </Link>
      </div>
    );
  }

  const totalPointsIntro = test.questions.reduce((s, q) => s + (q.points ?? 1), 0);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* INTRO / PRE-START SCREEN */}
      {phase === "intro" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/tests"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{isRu ? "Все тесты" : "Барлық тесттер"}</span>
            </Link>

            {isSharedLink && (
              <button
                type="button"
                disabled={savedCopy}
                onClick={() => {
                  saveCustomTest({ ...test, id: generateId("test") });
                  setSavedCopy(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-sky-400 disabled:text-emerald-700"
              >
                {savedCopy ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{isRu ? "Сохранено в мои тесты" : "Тесттеріме сақталды"}</span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-3.5 w-3.5 text-sky-600" />
                    <span>{isRu ? "Сохранить копию себе" : "Өзіме сақтап алу"}</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="mt-4 space-y-2">
            <h1 className="text-xl font-extrabold text-slate-900 sm:text-3xl">
              {test.title}
            </h1>
            {test.author && (
              <p className="text-xs font-semibold text-sky-700">
                {isRu ? "Составитель (учитель):" : "Құрастырушы (мұғалім):"} {test.author}
              </p>
            )}
            {test.description && (
              <p className="text-sm leading-relaxed text-slate-600">
                {test.description}
              </p>
            )}
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
              <div className="text-lg font-extrabold text-sky-600 sm:text-xl">
                {test.questions.length}
              </div>
              <div className="text-[11px] text-slate-500">
                {isRu ? "Вопросов" : "Сұрақ"} ({totalPointsIntro} {isRu ? "б." : "ұпай"})
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
              <div className="text-lg font-extrabold text-teal-600 sm:text-xl">
                {test.passPercent}%
              </div>
              <div className="text-[11px] text-slate-500">
                {isRu ? "Проходной балл" : "Өту шегі"}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
              <div className="text-lg font-extrabold text-amber-600 sm:text-xl">
                {test.timeLimitMin > 0 ? `${test.timeLimitMin} м` : "∞"}
              </div>
              <div className="text-[11px] text-slate-500">
                {isRu ? "Время" : "Уақыт"}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-slate-200 pt-5">
            <p className="text-xs font-bold text-slate-700">
              {isRu ? "Данные ученика (для сертификата и отчёта):" : "Оқушы мәліметтері (есеп пен сертификат үшін):"}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={studentInfo.fullName}
                onChange={(e) =>
                  setStudentInfo({ ...studentInfo, fullName: e.target.value })
                }
                placeholder={isRu ? "Фамилия и имя..." : "Аты-жөніңіз..."}
                className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                value={studentInfo.group}
                onChange={(e) =>
                  setStudentInfo({ ...studentInfo, group: e.target.value })
                }
                placeholder={isRu ? "Класс / Группа (напр. 11А, ФМ-23)..." : "Сынып / Топ (мысалы: 11А, ФМ-23)..."}
                className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={startTest}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-600/25 transition hover:opacity-95 active:scale-[0.99]"
          >
            <Play className="h-4 w-4" />
            <span>{isRu ? "Начать тест" : "Тестті бастау"}</span>
          </button>
        </div>
      )}

      {/* ACTIVE TEST SCREEN */}
      {phase === "active" && (
        <div className="space-y-4">
          {/* Sticky Progress & Timer Bar */}
          <div className="sticky top-[57px] z-30 rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-md backdrop-blur-md sm:top-[65px] sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate text-xs font-extrabold text-slate-900 sm:text-sm">
                  {test.title}
                </div>
                <div className="text-[11px] font-semibold text-slate-500">
                  {isRu ? "Отвечено" : "Жауап берілді"}: {answeredCount} / {orderedQuestions.length}
                </div>
              </div>

              {test.timeLimitMin > 0 && (
                <div
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                    secondsLeft < 120
                      ? "bg-rose-100 text-rose-700"
                      : "bg-sky-50 text-sky-700"
                  }`}
                >
                  <Clock className="h-4 w-4" />
                  <span>{formatTimer(secondsLeft)}</span>
                </div>
              )}
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 to-teal-500 transition-all"
                style={{
                  width: `${Math.round(
                    (answeredCount / Math.max(1, orderedQuestions.length)) * 100
                  )}%`,
                }}
              />
            </div>
          </div>

          {/* Questions */}
          {orderedQuestions.map((q, idx) => (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="mb-3 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-600">
                    {isRu ? "Вопрос" : "Сұрақ"} {idx + 1} / {orderedQuestions.length} ·{" "}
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
                        ? `Число (±${q.tolerancePercent ?? 2}%)`
                        : `Есептеу (±${q.tolerancePercent ?? 2}%)`
                      : isRu
                      ? "Соответствие"
                      : "Сәйкестендіру"}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400">
                    {q.points ?? 1} {isRu ? "б." : "ұпай"}
                  </span>
                </div>

                <h3 className="text-sm font-bold leading-relaxed text-slate-900">
                  <MathText text={q.question} />
                </h3>
              </div>

              {/* Single Choice */}
              {q.type === "single" && (
                <div className="grid gap-2 sm:grid-cols-2">
                  {(q.options || []).map((opt, oIdx) => {
                    const selected = singleAns[q.id] === oIdx;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() =>
                          setSingleAns((prev) => ({ ...prev, [q.id]: oIdx }))
                        }
                        className={`rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                          selected
                            ? "border-sky-500 bg-sky-500/15 font-semibold text-sky-900"
                            : "border-slate-200 bg-slate-50/90 text-slate-700 hover:border-slate-300"
                        }`}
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
                  {(q.options || []).map((opt, oIdx) => {
                    const list = multiAns[q.id] || [];
                    const checked = list.includes(oIdx);
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() =>
                          setMultiAns((prev) => {
                            const cur = prev[q.id] || [];
                            const next = cur.includes(oIdx)
                              ? cur.filter((x) => x !== oIdx)
                              : [...cur, oIdx];
                            return { ...prev, [q.id]: next };
                          })
                        }
                        className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                          checked
                            ? "border-sky-500 bg-sky-500/15 font-semibold text-sky-900"
                            : "border-slate-200 bg-slate-50/90 text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <span
                          className={`grid h-4 w-4 shrink-0 place-items-center rounded border text-[10px] ${
                            checked
                              ? "border-sky-600 bg-sky-600 text-white"
                              : "border-slate-400 bg-white"
                          }`}
                        >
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

              {/* Numeric */}
              {q.type === "numeric" && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={numAns[q.id] || ""}
                    onChange={(e) =>
                      setNumAns((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder={
                      isRu ? "Введите число..." : "Сандық мәнді енгізіңіз..."
                    }
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none sm:w-56"
                  />
                  {q.unit && (
                    <span className="text-xs font-bold text-slate-600">
                      {q.unit}
                    </span>
                  )}
                </div>
              )}

              {/* Match */}
              {q.type === "match" && (
                <div className="space-y-2.5">
                  {(q.pairs || []).map((pair, pIdx) => {
                    const currentMap = matchAns[q.id] || {};
                    const rightChoices =
                      matchOptionsMap[q.id] || (q.pairs || []).map((p) => p.right);
                    return (
                      <div
                        key={pIdx}
                        className="grid items-center gap-2 sm:grid-cols-2"
                      >
                        <div className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-sky-800">
                          <MathText text={pair.left} />
                        </div>
                        <select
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
                          <option value="">
                            {isRu ? "— Выберите соответствие —" : "— Сәйкесін таңдаңыз —"}
                          </option>
                          {rightChoices.map((rightText, oIdx) => (
                            <option key={oIdx} value={rightText}>
                              {rightText.replace(/\$/g, "")}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          {/* Finish Button */}
          <button
            type="button"
            onClick={() => {
              if (
                answeredCount < orderedQuestions.length &&
                !window.confirm(
                  isRu
                    ? `Вы ответили на ${answeredCount} из ${orderedQuestions.length} вопросов. Всё равно завершить тест?`
                    : `${orderedQuestions.length} сұрақтың ${answeredCount}-іне ғана жауап бердіңіз. Тестті аяқтайсыз ба?`
                )
              ) {
                return;
              }
              handleFinish();
            }}
            className="w-full rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-600/20 transition hover:opacity-95 active:scale-[0.99] sm:w-auto"
          >
            {isRu ? "Завершить тест и проверить" : "Тестті аяқтау және тексеру"}
          </button>
        </div>
      )}

      {/* RESULT SCREEN */}
      {phase === "result" && resultData && (
        <div className="space-y-5">
          {/* Printable Certificate / Result Banner */}
          <div
            className={`rounded-3xl border-2 p-5 sm:p-8 ${
              resultData.passed
                ? "border-emerald-400/60 bg-gradient-to-br from-emerald-50 via-white to-sky-50"
                : "border-amber-400/60 bg-gradient-to-br from-amber-50 via-white to-rose-50"
            }`}
          >
            <div className="text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white shadow-md">
                {resultData.passed ? (
                  <Award className="h-8 w-8 text-emerald-600" />
                ) : (
                  <XCircle className="h-8 w-8 text-rose-500" />
                )}
              </div>

              <div className="mt-3 text-xs font-extrabold uppercase tracking-wider text-sky-700">
                {test.title}
              </div>
              <div className="mt-1 text-4xl font-black text-slate-900 sm:text-5xl">
                {resultData.scorePct}%
              </div>
              <p className="mt-1.5 text-sm font-bold text-slate-700">
                {resultData.passed
                  ? isRu
                    ? "Тест успешно сдан!"
                    : "Тест сәтті тапсырылды!"
                  : isRu
                  ? `Необходимо минимум ${test.passPercent}%`
                  : `Кемінде ${test.passPercent}% жинау қажет`}
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs font-semibold text-slate-700">
                <span className="rounded-xl border border-slate-200 bg-white px-3 py-1.5">
                  {isRu ? "Ученик" : "Оқушы"}:{" "}
                  <strong>{studentInfo.fullName || "—"}</strong>
                </span>
                <span className="rounded-xl border border-slate-200 bg-white px-3 py-1.5">
                  {isRu ? "Группа" : "Тобы"}:{" "}
                  <strong>{studentInfo.group || "—"}</strong>
                </span>
                <span className="rounded-xl border border-slate-200 bg-white px-3 py-1.5">
                  {isRu ? "Баллы" : "Ұпай"}:{" "}
                  <strong>
                    {resultData.earnedPoints} / {resultData.totalPoints}
                  </strong>
                </span>
                <span className="rounded-xl border border-slate-200 bg-white px-3 py-1.5">
                  {isRu ? "Верно" : "Дұрыс"}:{" "}
                  <strong>
                    {resultData.correctCount} / {resultData.totalCount}
                  </strong>
                </span>
              </div>
            </div>

            <div className="no-print mt-6 flex flex-col justify-center gap-2 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={copyResultForTeacher}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-sky-500"
              >
                {copiedSummary ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>{isRu ? "Результат скопирован!" : "Нәтиже көшірілді!"}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>
                      {isRu ? "Скопировать результат учителю" : "Мұғалімге нәтижені көшіру"}
                    </span>
                  </>
                )}
              </button>

              <a
                href={`https://wa.me/?text=${encodeURIComponent(buildShareResultText())}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-500"
              >
                <Send className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" />
                <span>PDF / {isRu ? "Печать" : "Басып шығару"}</span>
              </button>

              <button
                type="button"
                onClick={startTest}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-200"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{isRu ? "Пройти ещё раз" : "Қайта тапсыру"}</span>
              </button>
            </div>
          </div>

          {/* Detailed Question Breakdown */}
          {test.showExplanations && (
            <div className="no-print space-y-3">
              <h2 className="text-base font-extrabold text-slate-900">
                {isRu ? "Разбор ответов" : "Жауаптарды талдау"}
              </h2>
              {orderedQuestions.map((q, idx) => {
                const ok = isQuestionCorrect(q);
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-4 shadow-sm ${
                      ok
                        ? "border-emerald-200 bg-white"
                        : "border-rose-200 bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-xs font-bold text-slate-900 sm:text-sm">
                        {idx + 1}. <MathText text={q.question} />
                      </div>
                      {ok ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      ) : (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                      )}
                    </div>

                    <div className="mt-2.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                      <span className="font-bold text-emerald-700">
                        {isRu ? "Правильный ответ: " : "Дұрыс жауап: "}
                      </span>
                      {q.type === "single" && (
                        <MathText text={q.options?.[q.correct ?? 0] || "—"} />
                      )}
                      {q.type === "multiple" && (
                        <span>
                          {(q.correctIndices || [])
                            .map((i) => q.options?.[i])
                            .filter(Boolean)
                            .join(" • ")}
                        </span>
                      )}
                      {q.type === "numeric" && (
                        <span>
                          {q.correctValue} {q.unit} (±{q.tolerancePercent ?? 2}%)
                        </span>
                      )}
                      {q.type === "match" && (
                        <div className="mt-1 space-y-1">
                          {(q.pairs || []).map((p, pIdx) => (
                            <div key={pIdx}>
                              <MathText text={`${p.left} → ${p.right}`} />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {q.explanation && (
                      <p className="mt-2 text-xs text-sky-700">
                        💡 <MathText text={q.explanation} />
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="no-print flex justify-center pt-2">
            <Link
              href="/tests"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{isRu ? "Вернуться к конструктору тестов" : "Тест конструкторына оралу"}</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PlayCustomTestPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Жүктелуде...
        </div>
      }
    >
      <PlayTestInner />
    </Suspense>
  );
}
