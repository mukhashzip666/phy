"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import bookContent from "@/data/bookContent.json";
import { LABS_META } from "@/data/testsData";
import { MODULE_PROBLEMS } from "@/data/moduleProblemsData";
import { MODULE_EXTRA_FORMULAS } from "@/data/moduleFormulasData";
import { useApp } from "@/context/AppContext";
import {
  CheckCircle2,
  Circle,
  BookOpen,
  FlaskConical,
  Sigma,
  ArrowRight,
  Award,
  HardDrive,
  Calculator,
} from "lucide-react";

export default function HomePage() {
  const {
    lang,
    readSections,
    miniTestScores,
    finalTestScores,
    completedLabs,
    solvedProblems,
    overallProgress,
    getModuleProgress,
    setPageContext,
  } = useApp();

  const isRu = lang === "ru";
  const extraFormulasTotal = Object.values(MODULE_EXTRA_FORMULAS).reduce(
    (sum, list) => sum + list.length,
    0
  );
  const totalFormulasCount = bookContent.formulas.length + extraFormulasTotal;

  useEffect(() => {
    setPageContext({
      pageTitle: isRu
        ? "Главная — Интерактивный учебник «Оптика»"
        : "Басты бет — «Оптика» интерактивті оқулығы",
      summary: "3 модуль, 20 параграф, 12 виртуалды зертхана",
    });
  }, [isRu, setPageContext]);

  // Find next unread section for "Continue studying" CTA
  const allSections = bookContent.modules.flatMap((m) =>
    m.sections.map((s) => ({ ...s, moduleId: m.id }))
  );
  const nextSection =
    allSections.find((s) => !readSections.includes(s.id)) || allSections[0];

  const readPct = Math.round((readSections.length / 20) * 100);
  const labsPct = Math.round((completedLabs.length / LABS_META.length) * 100);

  const moduleStyles = [
    {
      topBar: "border-t-secondary",
      badge: "bg-secondary-container text-on-secondary-container",
      progressBar: "bg-secondary",
      testBtn:
        "bg-secondary-container text-on-secondary-container hover:opacity-90",
    },
    {
      topBar: "border-t-primary",
      badge: "bg-primary-container text-on-primary-container",
      progressBar: "bg-primary",
      testBtn:
        "bg-primary-container text-on-primary-container hover:opacity-90",
    },
    {
      topBar: "border-t-tertiary",
      badge: "bg-tertiary-container text-on-tertiary-container",
      progressBar: "bg-tertiary",
      testBtn:
        "bg-tertiary-container text-on-tertiary-container hover:opacity-90",
    },
  ];

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* HERO SECTION (Stitch _1 Academic Textbook Card) */}
      <section className="rounded-2xl border border-outline-variant bg-surface p-5 sm:p-8">
        <div className="grid items-center gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          <div className="space-y-4">
            <div className="text-[12px] font-semibold text-primary">
              {isRu
                ? "Кызылординский университет имени Коркыт Ата · 2026"
                : "Қорқыт Ата атындағы Қызылорда университеті · 2026"}
            </div>

            <h1 className="text-[28px] font-bold leading-[1.2] tracking-[-0.6px] text-on-surface sm:text-[38px] sm:leading-[46px]">
              {isRu
                ? "Изучай оптику. Понимай. Применяй."
                : "Оптиканы зертте. Түсін. Қолдан."}
            </h1>

            <p className="max-w-xl text-[15px] leading-[1.65] text-on-surface-variant sm:text-[16px]">
              {isRu
                ? `Цифровой учебник для студентов физических и педагогических специальностей (авторы: ${bookContent.metadata.authors.join(", ")}): 20 параграфов, 90 тестов, 60 задач (по Волькенштейну), 12 виртуальных лабораторий, ${totalFormulasCount} формул и «Зерде AI».`
                : `Физика және педагогикалық мамандықтардың студенттеріне арналған цифрлық оқулық: 20 параграф, 90 тест (модульге 30-дан), 60 есеп (модульге 20-дан), 12 виртуалды зертхана, ${totalFormulasCount} формула және «Зерде AI» көмекшісі.`}
            </p>

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <Link
                href={`/modules/${nextSection.moduleId}/${nextSection.id}`}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-[14px] font-semibold text-on-primary transition-opacity duration-150 hover:opacity-90"
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {readSections.length > 0
                    ? isRu
                      ? `Продолжить: § ${nextSection.id}`
                      : `Оқуды жалғастыру: § ${nextSection.id}`
                    : isRu
                      ? "Начать обучение: § 1.1"
                      : "Оқуды бастау: § 1.1"}
                </span>
              </Link>

              <Link
                href="/labs"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-outline-variant bg-surface px-5 py-2.5 text-[14px] font-semibold text-on-surface transition-colors duration-150 hover:border-primary hover:text-primary"
              >
                <FlaskConical className="h-4 w-4 shrink-0 text-secondary" />
                <span>
                  {isRu ? "12 Виртуальных лабораторий" : "12 Виртуалды зертхана"}
                </span>
              </Link>
            </div>

            <div className="flex items-center gap-2 pt-1 text-[12px] text-on-surface-variant">
              <HardDrive className="h-3.5 w-3.5 shrink-0 text-secondary" />
              <span>
                {isRu
                  ? "Прогресс обучения сохраняется локально на этом устройстве без регистрации."
                  : "Оқу прогресі осы құрылғыда тіркеусіз сақталады."}
              </span>
            </div>
          </div>

          {/* Flat 2D Scientific Optical Lens Diagram (Stitch _1 style) */}
          <figure className="rounded-xl border border-outline-variant bg-surface p-4 sm:p-5">
            <svg
              viewBox="0 0 460 220"
              className="mx-auto h-auto w-full max-w-[440px]"
              role="img"
              aria-label="Жинағыш линзаның бас фокусы F және фокус аралығы f"
            >
              {/* Optical axis */}
              <line
                x1="18"
                y1="104"
                x2="442"
                y2="104"
                stroke="#94A3B8"
                strokeWidth="1.2"
                strokeDasharray="5 5"
              />
              {/* Vertical lens centerline */}
              <line
                x1="196"
                y1="26"
                x2="196"
                y2="182"
                stroke="#CBD5E1"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              {/* Thin biconvex lens */}
              <path
                d="M196 30 Q218 104 196 178 Q174 104 196 30 Z"
                className="fill-primary-container stroke-primary"
                strokeWidth="2"
              />
              {/* Incoming parallel rays */}
              <line x1="36" y1="54" x2="194" y2="54" className="stroke-primary" strokeWidth="2" />
              <polyline points="112,49 122,54 112,59" fill="none" className="stroke-primary" strokeWidth="1.8" />
              <line x1="36" y1="154" x2="194" y2="154" className="stroke-primary" strokeWidth="2" />
              <polyline points="112,149 122,154 112,159" fill="none" className="stroke-primary" strokeWidth="1.8" />
              {/* Refracted rays meeting at F */}
              <line x1="198" y1="54" x2="394" y2="141" className="stroke-secondary" strokeWidth="2" />
              <line x1="198" y1="154" x2="394" y2="67" className="stroke-secondary" strokeWidth="2" />
              {/* Focal point F */}
              <circle cx="312" cy="104" r="4.5" className="fill-tertiary" />
              <text
                x="312"
                y="88"
                textAnchor="middle"
                className="fill-tertiary"
                fontSize="14"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                F
              </text>
              {/* Optical center O */}
              <text
                x="204"
                y="119"
                className="fill-on-surface"
                fontSize="12"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
              >
                O
              </text>
              {/* Focal length bracket f */}
              <line x1="196" y1="192" x2="312" y2="192" className="stroke-outline" strokeWidth="1.3" />
              <line x1="196" y1="187" x2="196" y2="197" className="stroke-outline" strokeWidth="1.3" />
              <line x1="312" y1="187" x2="312" y2="197" className="stroke-outline" strokeWidth="1.3" />
              <text
                x="254"
                y="211"
                textAnchor="middle"
                className="fill-on-surface"
                fontSize="13"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
              >
                f
              </text>
            </svg>
            <figcaption className="mt-3 border-t border-outline-variant pt-3 text-[12px] text-on-surface-variant">
              {isRu
                ? "Рис. 1. Главный фокус F и фокусное расстояние f собирающей линзы."
                : "1-сызба. Жинағыш линзаның бас фокусы F және фокус аралығы f."}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 3 METRIC CARDS (Stitch _1 Style) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-outline-variant bg-surface p-5">
          <div className="flex items-center justify-between text-[13px] font-medium text-on-surface-variant">
            <span>{isRu ? "Прочитано параграфов" : "Оқылған параграфтар"}</span>
            <BookOpen className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between tabular-nums">
            <span className="text-[24px] font-bold tracking-tight text-on-surface">
              {readSections.length} / 20
            </span>
            <span className="text-[12px] font-semibold text-primary">{readPct}%</span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-variant">
            <div
              className="h-full rounded-full bg-primary transition-all duration-150"
              style={{ width: `${readPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-outline-variant bg-surface p-5">
          <div className="flex items-center justify-between text-[13px] font-medium text-on-surface-variant">
            <span>{isRu ? "Выполнено лабораторий" : "Аяқталған зертханалар"}</span>
            <FlaskConical className="h-4 w-4 text-secondary" />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between tabular-nums">
            <span className="text-[24px] font-bold tracking-tight text-on-surface">
              {completedLabs.length} / {LABS_META.length}
            </span>
            <span className="text-[12px] font-semibold text-secondary">{labsPct}%</span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-variant">
            <div
              className="h-full rounded-full bg-secondary transition-all duration-150"
              style={{ width: `${labsPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-outline-variant bg-surface p-5">
          <div className="flex items-center justify-between text-[13px] font-medium text-on-surface-variant">
            <span>{isRu ? "Общий прогресс курса" : "Жалпы курс прогресі"}</span>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between tabular-nums">
            <span className="text-[24px] font-bold tracking-tight text-on-surface">
              {overallProgress}%
            </span>
            <span className="text-[12px] text-on-surface-variant">
              90 {isRu ? "тестов" : "тест"} · 60 {isRu ? "задач" : "есеп"} · {totalFormulasCount}{" "}
              {isRu ? "формул" : "формула"}
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-variant">
            <div
              className="h-full rounded-full bg-success transition-all duration-150"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      </section>

      {/* 3 COURSE MODULES (Stitch _1 + _2 Academic Cards with Top Accent Stripe) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-[22px] font-bold tracking-tight text-on-surface sm:text-[26px]">
              {isRu ? "Учебные модули" : "Оқу модульдері"}
            </h2>
            <p className="mt-0.5 text-[13px] text-on-surface-variant">
              {isRu
                ? "3 основных раздела · 20 параграфов · по 30 тестов, 20 задач и справочнику формул в каждом модуле"
                : "3 негізгі бөлім · 20 параграф · әр модульде 30 тест, 20 есеп және формулалар анықтамалығы"}
            </p>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {bookContent.modules.map((mod, mIdx) => {
            const style = moduleStyles[mIdx % moduleStyles.length];
            const sectionIds = mod.sections.map((s) => s.id);
            const progress = getModuleProgress(mod.id, sectionIds);
            const readInMod = sectionIds.filter((id) => readSections.includes(id)).length;
            const finalScore = finalTestScores[mod.id];
            const modProblems = MODULE_PROBLEMS[mod.id] || [];
            const solvedInMod = modProblems.filter((p) =>
              solvedProblems.includes(p.id)
            ).length;

            return (
              <div
                key={mod.id}
                className={`flex min-w-0 flex-col justify-between rounded-2xl border border-outline-variant border-t-4 ${style.topBar} bg-surface p-5`}
              >
                <div>
                  {/* Top Meta Row */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${style.badge}`}
                    >
                      {mod.sections.length} {isRu ? "парагр." : "параграф"}
                    </span>
                    <span className="font-mono text-[12px] font-semibold text-on-surface-variant tabular-nums">
                      {progress}%
                    </span>
                  </div>

                  <h3 className="mt-3 text-[18px] font-bold leading-snug text-on-surface">
                    Модуль {mod.number} · {isRu ? mod.titleRu : mod.title}
                  </h3>
                  <p className="mt-1 text-justify text-[13px] leading-relaxed text-on-surface-variant">
                    {mod.description}
                  </p>

                  {/* Thin Progress Bar */}
                  <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-variant">
                    <div
                      className={`h-full rounded-full ${style.progressBar} transition-all duration-150`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  {/* Clean Paragraph Checklist */}
                  <div className="mt-4 space-y-1">
                    {mod.sections.map((sec) => {
                      const isRead = readSections.includes(sec.id);
                      const miniScore = miniTestScores[sec.id];
                      return (
                        <Link
                          key={sec.id}
                          href={`/modules/${mod.id}/${sec.id}`}
                          className="group flex items-center justify-between gap-2 rounded-lg border border-transparent px-2.5 py-2 text-[13px] text-on-surface transition-colors duration-150 hover:border-outline-variant hover:bg-background"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            {isRead ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                            ) : (
                              <Circle className="h-4 w-4 shrink-0 text-outline-variant group-hover:text-primary" />
                            )}
                            <span className="truncate font-medium group-hover:text-primary">
                              {sec.title}
                            </span>
                          </span>
                          {miniScore !== undefined ? (
                            <span className="shrink-0 rounded-md bg-success-container px-1.5 py-0.5 font-mono text-[11px] font-semibold text-on-success-container tabular-nums">
                              {miniScore}%
                            </span>
                          ) : (
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" />
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom Module Actions */}
                <div className="mt-5 space-y-2 border-t border-outline-variant pt-4">
                  <div className="flex items-center justify-between text-[12px] text-on-surface-variant tabular-nums">
                    <span>
                      {readInMod} / {mod.sections.length}{" "}
                      {isRu ? "прочитано" : "оқылды"} · {solvedInMod}/{modProblems.length}{" "}
                      {isRu ? "задач" : "есеп"}
                    </span>
                    {finalScore !== undefined && (
                      <span className="font-semibold text-success">
                        {isRu ? "Тест:" : "Тест:"} {finalScore}%
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/modules/${mod.id}/test?tab=test`}
                    className={`flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition-colors duration-150 ${style.testBtn}`}
                  >
                    <Award className="h-4 w-4" />
                    <span>
                      {isRu
                        ? "Итоговый тест (30 вопросов)"
                        : "Қорытынды тест (30 сұрақ)"}
                    </span>
                  </Link>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href={`/modules/${mod.id}/test?tab=problems`}
                      className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-outline-variant bg-background px-3 py-1.5 text-[12px] font-semibold text-on-surface transition-colors hover:border-secondary hover:text-secondary"
                    >
                      <Calculator className="h-3.5 w-3.5 text-secondary" />
                      <span>{isRu ? "20 Задач" : "20 Есеп"}</span>
                    </Link>
                    <Link
                      href={`/modules/${mod.id}/test?tab=formulas`}
                      className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-outline-variant bg-background px-3 py-1.5 text-[12px] font-semibold text-on-surface transition-colors hover:border-tertiary hover:text-tertiary"
                    >
                      <Sigma className="h-3.5 w-3.5 text-tertiary" />
                      <span>{isRu ? "Формулы" : "Формулалар"}</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2 QUICK ACCESS FEATURE CARDS */}
      <section className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/labs"
          className="group flex flex-col justify-between rounded-2xl border border-outline-variant bg-surface p-5 transition-colors duration-150 hover:border-secondary"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-secondary-container text-secondary">
                <FlaskConical className="h-4 w-4" />
              </span>
              <span className="text-[12px] font-semibold text-secondary tabular-nums">
                {completedLabs.length} / {LABS_META.length}{" "}
                {isRu ? "выполнено" : "аяқталды"}
              </span>
            </div>
            <h3 className="mt-4 text-[16px] font-bold text-on-surface">
              {isRu ? "Виртуальные лаборатории" : "Виртуалды зертханалар"}
            </h3>
            <p className="mt-1 text-[13px] leading-relaxed text-on-surface-variant">
              {isRu
                ? "12 интерактивных PhET-симуляций по преломлению, линзам, интерференции, дифракции и фотоэффекту."
                : "Сыну, линза, интерференция, дифракция, фотометрия және фотоэффект бойынша 12 зертханалық жұмыс."}
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary group-hover:underline">
            <span>{isRu ? "Открыть лаборатории" : "Зертхананы ашу"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </Link>

        <Link
          href="/formulas"
          className="group flex flex-col justify-between rounded-2xl border border-outline-variant bg-surface p-5 transition-colors duration-150 hover:border-tertiary"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-tertiary-container text-tertiary">
                <Sigma className="h-4 w-4" />
              </span>
              <span className="text-[12px] font-semibold text-tertiary tabular-nums">
                {totalFormulasCount} {isRu ? "формул" : "формула"}
              </span>
            </div>
            <h3 className="mt-4 text-[16px] font-bold text-on-surface">
              {isRu ? "Справочник формул" : "Формулалар анықтамалығы"}
            </h3>
            <p className="mt-1 text-[13px] leading-relaxed text-on-surface-variant">
              {isRu
                ? "Все пронумерованные законы и уравнения учебника в формате KaTeX с пояснением от Зерде AI."
                : "Өлшем бірліктері, символдар түсіндірмесі және AI түсіндіруі бар оқулықтың негізгі заңдары."}
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary group-hover:underline">
            <span>{isRu ? "Открыть справочник" : "Анықтамалықты ашу"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </Link>
      </section>
    </div>
  );
}
