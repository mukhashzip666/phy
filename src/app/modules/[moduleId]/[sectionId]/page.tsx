"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import bookContent from "@/data/bookContent.json";
import { SECTION_MINI_TESTS, LABS_META } from "@/data/testsData";
import { useApp } from "@/context/AppContext";
import { MathText, MathFormula } from "@/components/MathText";
import {
  CheckCircle2,
  FlaskConical,
  Sparkles,
  Lock,
  ArrowLeft,
  ArrowRight,
  Award,
  HelpCircle,
} from "lucide-react";

export default function SectionPage({
  params,
}: {
  params: Promise<{ moduleId: string; sectionId: string }>;
}) {
  const { moduleId, sectionId } = use(params);
  const {
    t,
    readSections,
    miniTestScores,
    markSectionRead,
    saveMiniTestScore,
    isModuleUnlocked,
    askAiAbout,
    setPageContext,
  } = useApp();

  const mod = bookContent.modules.find((m) => m.id === moduleId);
  const secIndex = mod?.sections.findIndex((s) => s.id === sectionId) ?? -1;
  const sec = mod?.sections[secIndex];

  const miniQuestions = SECTION_MINI_TESTS[sectionId] || [];
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [miniHint, setMiniHint] = useState<string | null>(null);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setMiniHint(null);
    setMobileTocOpen(false);
    if (sec && mod) {
      setPageContext({
        pageTitle: `${sec.title} (${mod.shortTitle})`,
        sectionId: sec.id,
        summary: `Параграф ${sec.id}, формулалар саны: ${sec.formulas.length}`,
      });
    }
  }, [sectionId, sec, mod, setPageContext]);

  if (!mod || !sec) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-lg font-bold text-slate-800">Параграф табылмады</p>
        <Link href="/" className="mt-4 inline-block text-sm text-sky-600 underline">
          Басты бетке оралу
        </Link>
      </div>
    );
  }

  const unlocked = isModuleUnlocked(mod.id);
  if (!unlocked) {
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
          Модульдер тізіміне қайту
        </Link>
      </div>
    );
  }

  const isRead = readSections.includes(sec.id);
  const linkedLabs = LABS_META.filter((l) => sec.labIds.includes(l.id));
  const prevSec = secIndex > 0 ? mod.sections[secIndex - 1] : null;
  const nextSec =
    secIndex < mod.sections.length - 1 ? mod.sections[secIndex + 1] : null;

  const handleMiniSubmit = () => {
    if (!miniQuestions.length) return;
    const answeredCount = Object.keys(answers).length;
    if (answeredCount === 0) {
      setMiniHint("Алдымен кемінде бір сұрақтың жауап нұсқасын таңдаңыз.");
      return;
    }
    setMiniHint(null);
    let correctCount = 0;
    miniQuestions.forEach((q, idx) => {
      if (answers[idx] === q.correct) correctCount++;
    });
    const pct = Math.round((correctCount / miniQuestions.length) * 100);
    setSubmitted(true);
    saveMiniTestScore(sec.id, pct);
  };

  const currentMiniScore = submitted
    ? Math.round(
        (miniQuestions.filter((q, i) => answers[i] === q.correct).length /
          Math.max(1, miniQuestions.length)) *
          100
      )
    : miniTestScores[sec.id];

  return (
    <div className="grid gap-4 pb-24 sm:gap-6 sm:pb-16 lg:grid-cols-[270px_1fr]">
      {/* Sidebar TOC (Collapsible on mobile, sticky on desktop) */}
      <aside className="h-fit rounded-2xl border border-slate-200 bg-white shadow-sm p-3.5 sm:p-4 lg:sticky lg:top-20">
        <div className="flex items-center justify-between gap-2 lg:block lg:border-b lg:border-slate-200 lg:pb-3 lg:mb-3">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Барлық модульдер
            </Link>
            <h2 className="mt-1 text-xs font-extrabold uppercase tracking-wider text-slate-700 lg:mt-2">
              {mod.shortTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setMobileTocOpen(!mobileTocOpen)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-sky-700 lg:hidden"
          >
            {mobileTocOpen ? "Мазмұнды жабу ▲" : `Мазмұны (${secIndex + 1}/${mod.sections.length}) ▼`}
          </button>
        </div>

        <div className={`${mobileTocOpen ? "mt-3 block border-t border-slate-200 pt-3" : "hidden"} lg:block`}>
          <nav className="space-y-1">
            {mod.sections.map((s) => {
              const active = s.id === sec.id;
              const done = readSections.includes(s.id);
              const score = miniTestScores[s.id];
              return (
                <Link
                  key={s.id}
                  href={`/modules/${mod.id}/${s.id}`}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs transition ${
                    active
                      ? "bg-sky-500/20 font-bold text-sky-700 ring-1 ring-sky-500/40"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span className="line-clamp-2">{s.title}</span>
                  <span className="flex shrink-0 items-center gap-1">
                    {score !== undefined && (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-teal-700">
                        {score}%
                      </span>
                    )}
                    {done && <span className="font-bold text-emerald-600">✓</span>}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-slate-200 pt-3">
            <Link
              href={`/modules/${mod.id}/test`}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 px-3 py-2.5 text-xs font-bold text-white transition hover:opacity-95"
            >
              <Award className="h-4 w-4" />
              <span>{t.finalTestBtn}</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <article className="min-w-0 space-y-4 sm:space-y-6">
        {/* Section Header */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-lg bg-sky-500/15 px-2.5 py-1 text-xs font-bold text-sky-700">
              Модуль {mod.number} · Бет {sec.page}
            </span>
            <button
              type="button"
              onClick={() => markSectionRead(sec.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                isRead
                  ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-700"
                  : "border border-slate-300 bg-slate-100 text-slate-800 hover:border-sky-500/50"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isRead ? t.readDone : t.markRead}</span>
            </button>
          </div>

          <h1 className="mt-3 text-xl font-extrabold text-slate-900 sm:text-2xl">
            {sec.title}
          </h1>

          {/* Linked Virtual Labs Banner */}
          {linkedLabs.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {linkedLabs.map((lab) => (
                <Link
                  key={lab.id}
                  href={`/labs/${lab.id}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-teal-500/40 bg-teal-500/15 px-4 py-2 text-xs font-bold text-teal-900 transition hover:bg-teal-500/25"
                >
                  <FlaskConical className="h-4 w-4 text-teal-700" />
                  <span>
                    {t.goToLab}: {lab.titleKk} →
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Textbook Content Blocks */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white shadow-sm p-4 sm:p-6 leading-relaxed text-slate-800">
          {sec.blocks.map((block, idx) => {
            if (block.type === "subheading") {
              return (
                <h2
                  key={idx}
                  className="mt-6 border-l-4 border-sky-400 pl-3 text-lg font-bold text-slate-900"
                >
                  {block.text}
                </h2>
              );
            }

            if (block.type === "formula") {
              const latex = block.latex || "";
              const num = block.number;
              return (
                <div
                  key={idx}
                  className="my-4 flex flex-col gap-3 rounded-2xl border border-sky-500/30 bg-slate-50 px-3.5 py-3 shadow-inner sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-4"
                >
                  <div className="w-full overflow-x-auto py-1 text-sm text-slate-900 sm:w-auto sm:text-base">
                    <MathFormula latex={latex} displayMode />
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-2 border-t border-slate-200/80 pt-2 sm:justify-end sm:border-0 sm:pt-0">
                    {num ? (
                      <span className="rounded-md bg-slate-200/70 px-2 py-1 text-xs font-bold text-slate-700">
                        ({num})
                      </span>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        askAiAbout(
                          `${sec.title} тақырыбындағы ${
                            num ? `(${num})` : ""
                          } формуласын түсіндіріп берші: $$${latex}$$ Ондағы әрбір шама нені білдіреді және өлшем бірліктері қандай?`
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-500/30 active:scale-95"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{t.askAi}</span>
                    </button>
                  </div>
                </div>
              );
            }

            if (block.type === "image" && "src" in block) {
              return (
                <figure
                  key={idx}
                  className="my-5 flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-4"
                >
                  <img
                    src={block.src}
                    alt={block.caption || sec.title}
                    className="max-h-80 w-auto rounded-lg bg-white p-2 object-contain"
                    loading="lazy"
                  />
                  {block.caption && (
                    <figcaption className="mt-2.5 text-center text-xs font-medium text-slate-500">
                      {block.caption}
                    </figcaption>
                  )}
                </figure>
              );
            }

            if (block.type === "table" && "rows" in block && Array.isArray(block.rows)) {
              return (
                <div
                  key={idx}
                  className="my-4 overflow-x-auto rounded-xl border border-slate-200"
                >
                  <table className="w-full border-collapse text-left text-xs">
                    <tbody>
                      {block.rows.map((row: string[], rIdx: number) => (
                        <tr
                          key={rIdx}
                          className={
                            rIdx === 0
                              ? "border-b border-slate-300 bg-slate-100 font-bold text-sky-700"
                              : "border-b border-slate-200 bg-slate-50/70"
                          }
                        >
                          {row.map((cell: string, cIdx: number) => (
                            <td key={cIdx} className="p-3 align-top">
                              <MathText text={cell} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            }

            return (
              <p key={idx} className="text-sm leading-7 text-slate-800">
                <MathText text={block.text || ""} />
              </p>
            );
          })}
        </div>

        {/* Mini-Test Section (5 Questions) */}
        {miniQuestions.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-sky-600" />
                <h2 className="text-lg font-bold text-slate-900">
                  {t.miniTestTitle}
                </h2>
              </div>
              {currentMiniScore !== undefined && (
                <span className="rounded-full bg-teal-500/20 px-3 py-1 text-xs font-bold text-teal-700">
                  Нәтиже: {currentMiniScore}%
                </span>
              )}
            </div>

            <div className="space-y-5">
              {miniQuestions.map((mq, qIdx) => {
                const chosen = answers[qIdx];
                return (
                  <div
                    key={qIdx}
                    className="rounded-xl border border-slate-200 bg-slate-50/90 p-4"
                  >
                    <p className="mb-3 text-sm font-semibold text-slate-900">
                      {qIdx + 1}. {mq.q}
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {mq.options.map((opt, oIdx) => {
                        const isSelected = chosen === oIdx;
                        const isCorrect = mq.correct === oIdx;
                        let btnStyle =
                          "border-slate-200 bg-white text-slate-700 hover:border-slate-300";
                        if (submitted) {
                          if (isCorrect) {
                            btnStyle =
                              "border-emerald-500/60 bg-emerald-500/15 text-emerald-900 font-semibold";
                          } else if (isSelected && !isCorrect) {
                            btnStyle =
                              "border-rose-500/60 bg-rose-500/15 text-rose-900";
                          }
                        } else if (isSelected) {
                          btnStyle =
                            "border-sky-500 bg-sky-500/20 text-sky-900 font-semibold";
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={submitted}
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                            }
                            className={`rounded-lg border px-3 py-2.5 text-left text-xs transition ${btnStyle}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {submitted && (
                      <p className="mt-2.5 text-xs text-sky-700">
                        💡 {mq.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              {!submitted ? (
                <>
                  <button
                    type="button"
                    onClick={handleMiniSubmit}
                    className="w-full rounded-xl bg-sky-500 px-5 py-3 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-sky-400 active:scale-[0.99] sm:w-auto sm:py-2.5"
                  >
                    Жауаптарды тексеру ({Object.keys(answers).length}/{miniQuestions.length})
                  </button>
                  {miniHint && (
                    <span className="text-xs font-medium text-rose-600">
                      {miniHint}
                    </span>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setSubmitted(false);
                    setMiniHint(null);
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-800 hover:border-sky-500 sm:w-auto"
                >
                  Қайта тапсыру
                </button>
              )}
            </div>
          </section>
        )}

        {/* Prev / Next Navigation */}
        <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2 sm:gap-3">
          {prevSec ? (
            <Link
              href={`/modules/${mod.id}/${prevSec.id}`}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-800 shadow-sm transition hover:border-sky-500/50"
            >
              <ArrowLeft className="h-4 w-4 shrink-0 text-slate-500" />
              <span className="line-clamp-1">{prevSec.title}</span>
            </Link>
          ) : (
            <div className="hidden sm:block" />
          )}

          {nextSec ? (
            <Link
              href={`/modules/${mod.id}/${nextSec.id}`}
              className="flex items-center justify-between gap-2.5 rounded-xl bg-sky-500 px-4 py-3 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-sky-400"
            >
              <span className="line-clamp-1">{nextSec.title}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          ) : (
            <Link
              href={`/modules/${mod.id}/test`}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 px-5 py-3 text-xs font-bold text-white shadow-sm"
            >
              <Award className="h-4 w-4 shrink-0" />
              <span>{t.finalTestBtn} →</span>
            </Link>
          )}
        </div>
      </article>
    </div>
  );
}

