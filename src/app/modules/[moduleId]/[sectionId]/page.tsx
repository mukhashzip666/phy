"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import bookContent from "@/data/bookContent.json";
import { SECTION_MINI_TESTS, LABS_META } from "@/data/testsData";
import { useApp } from "@/context/AppContext";
import { MathText, MathFormula } from "@/components/MathText";
import {
  CheckCircle2,
  Circle,
  FlaskConical,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Award,
  ChevronDown,
  ChevronRight,
  BookOpen,
} from "lucide-react";

export default function SectionPage({
  params,
}: {
  params: Promise<{ moduleId: string; sectionId: string }>;
}) {
  const { moduleId, sectionId } = use(params);
  const {
    lang,
    t,
    readSections,
    miniTestScores,
    markSectionRead,
    saveMiniTestScore,
    askAiAbout,
    setPageContext,
  } = useApp();

  const isRu = lang === "ru";
  const mod = bookContent.modules.find((m) => m.id === moduleId);
  const secIndex = mod?.sections.findIndex((s) => s.id === sectionId) ?? -1;
  const sec = mod?.sections[secIndex];

  const miniQuestions = SECTION_MINI_TESTS[sectionId] || [];
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [miniHint, setMiniHint] = useState<string | null>(null);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [expandedModId, setExpandedModId] = useState<string>(moduleId);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setMiniHint(null);
    setMobileTocOpen(false);
    setExpandedModId(moduleId);
    if (sec && mod) {
      setPageContext({
        pageTitle: `${sec.title} (${mod.shortTitle})`,
        sectionId: sec.id,
        summary: `Параграф ${sec.id}, формулалар саны: ${sec.formulas.length}`,
      });
    }
  }, [sectionId, moduleId, sec, mod, setPageContext]);

  if (!mod || !sec) {
    return (
      <div className="rounded-2xl border border-outline-variant bg-surface p-8 text-center">
        <p className="text-lg font-bold text-on-surface">Параграф табылмады</p>
        <Link href="/" className="mt-4 inline-block text-sm font-semibold text-primary underline">
          Басты бетке оралу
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
    if (Object.keys(answers).length === 0) {
      setMiniHint(
        isRu
          ? "Выберите хотя бы один вариант ответа."
          : "Алдымен кемінде бір сұрақтың жауап нұсқасын таңдаңыз."
      );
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
    <div className="grid items-start gap-6 lg:grid-cols-[248px_minmax(0,1fr)] xl:grid-cols-[248px_minmax(0,1fr)_268px]">
      {/* LEFT SIDEBAR: Textbook TOC (All 3 Modules Accordion — Stitch 1.3) */}
      <aside className="rounded-2xl border border-outline-variant bg-surface p-4 lg:sticky lg:top-20">
        <div className="flex items-center justify-between gap-2 lg:mb-3 lg:border-b lg:border-outline-variant lg:pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary lg:hidden" />
            <h2 className="text-[14px] font-bold text-on-surface">
              {isRu ? "Содержание учебника" : "Оқулық мазмұны"}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setMobileTocOpen(!mobileTocOpen)}
            className="rounded-lg border border-outline-variant bg-surface-variant px-2.5 py-1 text-[12px] font-semibold text-primary lg:hidden"
          >
            {mobileTocOpen
              ? isRu
                ? "Скрыть ▲"
                : "Жабу ▲"
              : `§ ${sec.id} (${secIndex + 1}/${mod.sections.length}) ▼`}
          </button>
        </div>

        <div
          className={`${
            mobileTocOpen
              ? "mt-3 block border-t border-outline-variant pt-3"
              : "hidden"
          } space-y-2 lg:block`}
        >
          {bookContent.modules.map((m) => {
            const isOpen = expandedModId === m.id;
            return (
              <div
                key={m.id}
                className="border-b border-outline-variant/70 pb-2 last:border-0 last:pb-0"
              >
                <button
                  type="button"
                  onClick={() => setExpandedModId(isOpen ? "" : m.id)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] font-semibold text-on-surface transition-colors hover:bg-surface-variant"
                >
                  <span className="truncate">
                    {m.number}. {isRu ? m.titleRu : m.title}
                  </span>
                  {isOpen ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-on-surface-variant" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-on-surface-variant" />
                  )}
                </button>

                {isOpen && (
                  <nav className="mt-1 space-y-0.5 pl-1">
                    {m.sections.map((s) => {
                      const active = s.id === sec.id;
                      const done = readSections.includes(s.id);
                      return (
                        <Link
                          key={s.id}
                          href={`/modules/${m.id}/${s.id}`}
                          className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[12px] transition-colors duration-150 ${
                            active
                              ? "bg-primary-container font-semibold text-on-primary-container"
                              : "text-on-surface-variant hover:bg-surface-variant hover:text-on-surface"
                          }`}
                        >
                          <span className="line-clamp-1">{s.title}</span>
                          {done ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
                          ) : active ? (
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-primary" />
                          ) : null}
                        </Link>
                      );
                    })}
                    <Link
                      href={`/modules/${m.id}/test?tab=test`}
                      className="mt-1.5 flex items-center gap-1.5 rounded-lg bg-surface-variant px-2.5 py-1.5 text-[12px] font-semibold text-primary hover:bg-primary-container"
                    >
                      <Award className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {isRu ? "30 Тестов · 20 Задач" : "30 Тест · 20 Есеп"}
                      </span>
                    </Link>
                  </nav>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* CENTER: Calm Academic Reading Sheet (Stitch 1.3) */}
      <article className="min-w-0 rounded-2xl border border-outline-variant bg-surface p-5 sm:p-8">
        {/* Breadcrumb */}
        <nav className="mb-3 flex flex-wrap items-center gap-1.5 text-[12px] text-on-surface-variant">
          <Link href="/" className="hover:text-primary hover:underline">
            {isRu ? "Главная" : "Басты бет"}
          </Link>
          <span>/</span>
          <span>
            Модуль {mod.number}. {isRu ? mod.titleRu : mod.title}
          </span>
          <span>/</span>
          <span className="font-semibold text-on-surface">§ {sec.id}</span>
        </nav>

        {/* Section Eyebrow + Title */}
        <div className="mb-6 border-b border-outline-variant pb-5">
          <div className="text-[12px] font-semibold uppercase tracking-wide text-primary">
            § {sec.id} {isRu ? "ПАРАГРАФ" : "ПАРАГРАФ"} ·{" "}
            {isRu ? `СТР. ${sec.page}` : `${sec.page}-БЕТ`}
          </div>
          <h1 className="mt-1.5 text-[24px] font-bold leading-tight tracking-tight text-on-surface sm:text-[30px]">
            {sec.title}
          </h1>

          {/* Mobile/Tablet Linked Lab quick pill (hidden on xl where right rail shows it) */}
          {linkedLabs.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2 xl:hidden">
              {linkedLabs.map((lab) => (
                <Link
                  key={lab.id}
                  href={`/labs/${lab.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-secondary/30 bg-secondary-container px-3 py-1.5 text-[12px] font-semibold text-on-secondary-container"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  <span>{lab.titleKk} →</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Continuous Long-Form Reading Flow (17px / 1.7 line-height) */}
        <div className="space-y-5 text-[16px] leading-[1.7] text-on-surface sm:text-[17px] sm:leading-[29px]">
          {sec.blocks.map((block, idx) => {
            if (block.type === "subheading") {
              return (
                <h2
                  key={idx}
                  className="mt-8 border-b border-outline-variant pb-2 text-[20px] font-bold tracking-tight text-on-surface"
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
                  className="my-5 flex flex-col gap-3 rounded-xl border border-outline-variant bg-background px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="w-full overflow-x-auto text-on-surface sm:w-auto">
                    <MathFormula latex={latex} displayMode />
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-3 border-t border-outline-variant/70 pt-2 sm:justify-end sm:border-0 sm:pt-0">
                    {num ? (
                      <span className="font-mono text-[13px] font-semibold text-on-surface-variant tabular-nums">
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
                      className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface px-2.5 py-1 text-[12px] font-semibold text-primary transition-colors hover:border-primary hover:bg-primary-container"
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
                  className="my-6 overflow-hidden rounded-xl border border-outline-variant bg-surface"
                >
                  <div className="flex items-center justify-between border-b border-outline-variant/70 bg-background px-4 py-2 text-[12px] font-medium text-on-surface-variant">
                    <span>
                      {isRu ? "2D оптическая схема" : "2D оптикалық сызба"}
                    </span>
                    <span className="font-mono text-[11px]">§ {sec.id}</span>
                  </div>
                  <div className="flex justify-center bg-surface p-3 sm:p-4">
                    <div className="flex justify-center rounded-lg bg-white p-2">
                      <img
                        src={block.src}
                        alt={block.caption || sec.title}
                        className="max-h-[360px] w-auto object-contain"
                        loading="lazy"
                      />
                    </div>
                  </div>
                  {block.caption && (
                    <figcaption className="border-t border-outline-variant/70 bg-background px-4 py-2.5 text-justify text-[13px] leading-snug text-on-surface-variant">
                      <MathText text={block.caption} />
                    </figcaption>
                  )}
                </figure>
              );
            }

            if (block.type === "table" && "rows" in block && Array.isArray(block.rows)) {
              return (
                <div
                  key={idx}
                  className="my-5 overflow-x-auto rounded-xl border border-outline-variant"
                >
                  <table className="w-full border-collapse text-left text-[13px]">
                    <tbody>
                      {block.rows.map((row: string[], rIdx: number) => (
                        <tr
                          key={rIdx}
                          className={
                            rIdx === 0
                              ? "border-b border-outline-variant bg-surface-variant font-semibold text-on-surface"
                              : "border-b border-outline-variant/70 bg-surface"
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
              <p key={idx} className="text-justify hyphens-auto text-on-surface">
                <MathText text={block.text || ""} />
              </p>
            );
          })}
        </div>

        {/* Embedded Mini-Test (Stitch 1.3 Clean Card) */}
        {miniQuestions.length > 0 && (
          <section className="mt-10 rounded-xl border border-outline-variant bg-background p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[17px] font-bold text-on-surface">
                {isRu
                  ? "Самопроверка (мини-тест)"
                  : "Өзін-өзі тексеру (мини-тест)"}
              </h2>
              {currentMiniScore !== undefined && (
                <span className="rounded-full bg-success-container px-3 py-0.5 font-mono text-[12px] font-semibold text-on-success-container tabular-nums">
                  {isRu ? "Результат:" : "Нәтиже:"} {currentMiniScore}%
                </span>
              )}
            </div>

            <div className="space-y-5">
              {miniQuestions.map((mq, qIdx) => {
                const chosen = answers[qIdx];
                return (
                  <div key={qIdx} className="space-y-2.5">
                    <p className="text-justify text-[14px] font-semibold text-on-surface">
                      {qIdx + 1}. {mq.q}
                    </p>
                    <div className="space-y-2">
                      {mq.options.map((opt, oIdx) => {
                        const isSelected = chosen === oIdx;
                        const isCorrect = mq.correct === oIdx;
                        let style =
                          "border-outline-variant bg-surface text-on-surface hover:border-primary/60";
                        if (submitted) {
                          if (isCorrect) {
                            style =
                              "border-success bg-success-container text-on-success-container font-semibold";
                          } else if (isSelected && !isCorrect) {
                            style =
                              "border-error bg-error-container text-on-error-container";
                          }
                        } else if (isSelected) {
                          style =
                            "border-primary bg-primary-container text-on-primary-container font-semibold";
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={submitted}
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                            }
                            className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-[13px] transition-colors duration-150 ${style}`}
                          >
                            {isSelected ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                            ) : (
                              <Circle className="h-4 w-4 shrink-0 text-outline-variant" />
                            )}
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                    {submitted && (
                      <p className="rounded-lg bg-primary-container/60 px-3 py-2 text-justify text-[12px] text-on-primary-container">
                        {mq.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {!submitted ? (
                <>
                  <button
                    type="button"
                    onClick={handleMiniSubmit}
                    className="min-h-[44px] rounded-xl bg-primary px-5 py-2.5 text-[13px] font-semibold text-on-primary transition-opacity hover:opacity-90"
                  >
                    {isRu ? "Проверить" : "Тексеру"} ({Object.keys(answers).length}/
                    {miniQuestions.length})
                  </button>
                  {miniHint && (
                    <span className="text-[12px] font-medium text-error">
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
                  className="min-h-[44px] rounded-xl border border-outline-variant bg-surface px-4 py-2 text-[13px] font-semibold text-on-surface hover:border-primary"
                >
                  {isRu ? "Пройти ещё раз" : "Қайта тапсыру"}
                </button>
              )}
            </div>
          </section>
        )}

        {/* Bottom Reading Footer (Mark Read + Prev / Next — Stitch 1.3) */}
        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-outline-variant pt-5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => markSectionRead(sec.id)}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 py-2 text-[13px] font-semibold transition-colors duration-150 ${
              isRead
                ? "border-success/40 bg-success-container text-on-success-container"
                : "border-outline-variant bg-surface text-on-surface hover:border-success hover:text-success"
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{isRead ? t.readDone : t.markRead}</span>
          </button>

          <div className="flex items-center gap-2">
            {prevSec && (
              <Link
                href={`/modules/${mod.id}/${prevSec.id}`}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-outline-variant bg-surface px-4 py-2 text-[13px] font-semibold text-on-surface transition-colors hover:border-primary sm:flex-none"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>§ {prevSec.id}</span>
              </Link>
            )}

            {nextSec ? (
              <Link
                href={`/modules/${mod.id}/${nextSec.id}`}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-[13px] font-semibold text-on-primary transition-opacity hover:opacity-90 sm:flex-none"
              >
                <span>
                  {isRu ? `Далее: § ${nextSec.id}` : `Келесі: § ${nextSec.id}`}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href={`/modules/${mod.id}/test`}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-[13px] font-semibold text-on-primary transition-opacity hover:opacity-90 sm:flex-none"
              >
                <Award className="h-4 w-4" />
                <span>{t.finalTestBtn} →</span>
              </Link>
            )}
          </div>
        </div>
      </article>

      {/* RIGHT CONTEXTUAL RAIL (Desktop xl — Stitch 1.3) */}
      <aside className="hidden space-y-4 xl:sticky xl:top-20 xl:block">
        {/* Card 1: Ask Zerde AI */}
        <div className="rounded-2xl border border-outline-variant bg-surface p-4">
          <div className="flex items-center gap-2 text-[14px] font-bold text-on-surface">
            <Sparkles className="h-4 w-4 text-primary" />
            <span>{isRu ? "Спросить у Зерде AI" : "Зерде AI-дан сұрау"}</span>
          </div>
          <p className="mt-1.5 text-[12px] leading-relaxed text-on-surface-variant">
            {isRu
              ? "Задайте вопрос по непонятным формулам или явлениям из этого параграфа."
              : "Осы тақырып бойынша түсініксіз тұстарын немесе есептерді сұраңыз."}
          </p>
          <button
            type="button"
            onClick={() =>
              askAiAbout(
                `«${sec.title}» параграфының негізгі мазмұны мен формулаларын қысқаша түсіндіріп берші.`
              )
            }
            className="mt-3 w-full rounded-xl bg-primary-container px-3 py-2 text-[12px] font-semibold text-on-primary-container transition-opacity hover:opacity-90"
          >
            {isRu ? "Объяснить этот параграф" : "Осы параграфты түсіндір"}
          </button>
        </div>

        {/* Card 2: Linked Virtual Labs */}
        {linkedLabs.length > 0 && (
          <div className="rounded-2xl border border-outline-variant bg-surface p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-secondary">
              {isRu ? "Связанная лаборатория" : "Байланысты зертхана"}
            </div>
            <div className="mt-2 space-y-3">
              {linkedLabs.map((lab) => (
                <div key={lab.id}>
                  <div className="text-[14px] font-bold leading-snug text-on-surface">
                    {isRu ? lab.titleRu : lab.titleKk}
                  </div>
                  <p className="mt-1 text-[12px] text-on-surface-variant">
                    {lab.subtitleKk}
                  </p>
                  <Link
                    href={`/labs/${lab.id}`}
                    className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline"
                  >
                    <span>
                      {isRu ? "Открыть лабораторию" : "Зертхананы ашу"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Card 3: Linked Formulas */}
        {sec.formulas.length > 0 && (
          <div className="rounded-2xl border border-outline-variant bg-surface p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-tertiary">
              {isRu ? "Формулы параграфа" : "Байланысты формулалар"}
            </div>
            <div className="mt-2.5 space-y-2">
              {sec.formulas.slice(0, 4).map((f, idx) => (
                <div
                  key={idx}
                  className="overflow-x-auto rounded-lg border border-outline-variant bg-background px-2.5 py-2 text-[12px]"
                >
                  <MathFormula latex={f.latex} />
                </div>
              ))}
            </div>
            <Link
              href="/formulas"
              className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline"
            >
              <span>
                {isRu ? "Перейти в справочник" : "Анықтамалыққа өту"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
