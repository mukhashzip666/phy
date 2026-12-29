"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import bookContent from "@/data/bookContent.json";
import { MODULE_FINAL_TESTS, SECTION_MINI_TESTS } from "@/data/testsData";
import { useApp } from "@/context/AppContext";
import { MathText } from "@/components/MathText";
import {
  CustomTest,
  CustomQuestion,
  CustomQuestionType,
  createEmptyQuestion,
  createEmptyTest,
  encodeTestToToken,
  generateId,
  sanitizeTestForSave,
  validateCustomTest,
} from "@/lib/customTests";
import {
  Plus,
  Trash2,
  Copy,
  Share2,
  Play,
  Edit3,
  Download,
  Upload,
  Check,
  X,
  ArrowUp,
  ArrowDown,
  ClipboardList,
  BookOpen,
  Award,
  BarChart3,
  Sparkles,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Send,
} from "lucide-react";

const MATH_CHIPS = [
  { label: "λ", snippet: "$\\lambda$" },
  { label: "α, γ", snippet: "$\\alpha$, $\\gamma$" },
  { label: "n₂₁", snippet: "$n_{21}$" },
  { label: "Линза", snippet: "$\\frac{1}{F} = \\frac{1}{d} + \\frac{1}{f}$" },
  { label: "Снеллиус", snippet: "$\\frac{\\sin\\alpha}{\\sin\\gamma} = n_{21}$" },
  { label: "Δx", snippet: "$\\Delta x = \\frac{l\\lambda}{d}$" },
  { label: "hν", snippet: "$h\\nu = A + \\frac{mv^2}{2}$" },
];

function createSampleTest(lang: "kk" | "ru"): CustomTest {
  const now = Date.now();
  if (lang === "ru") {
    return {
      id: generateId("test"),
      title: "Геометрическая оптика — Контрольная работа №1",
      description:
        "Пример теста для проверки знаний по законам отражения, преломления и тонким линзам.",
      author: "Учитель физики",
      moduleTag: "mod-1",
      passPercent: 70,
      timeLimitMin: 15,
      shuffleQuestions: false,
      showExplanations: true,
      createdAt: now,
      updatedAt: now,
      questions: [
        {
          id: generateId("q"),
          type: "single",
          question:
            "Чему равен угол отражения $\\beta$, если угол падения луча на плоское зеркало составляет $\\alpha = 35^\\circ$?",
          options: ["$35^\\circ$", "$55^\\circ$", "$70^\\circ$", "$90^\\circ$"],
          correct: 0,
          points: 1,
          explanation: "По закону отражения света угол отражения равен углу падения: $\\beta = \\alpha = 35^\\circ$.",
        },
        {
          id: generateId("q"),
          type: "multiple",
          question: "Выберите верные утверждения о явлении полного внутреннего отражения:",
          options: [
            "Наблюдается при переходе света из оптически более плотной среды в менее плотную ($n_1 > n_2$)",
            "Предельный угол определяется формулой $\\sin\\alpha_0 = \\frac{n_2}{n_1}$",
            "На этом явлении основана работа оптических волокон (световодов)",
            "Происходит при переходе света из воздуха в стекло под любым углом",
          ],
          correctIndices: [0, 1, 2],
          points: 2,
          explanation: "Полное внутреннее отражение возможно только при $n_1 > n_2$ и $\\alpha \\ge \\alpha_0$.",
        },
        {
          id: generateId("q"),
          type: "numeric",
          question:
            "Определите оптическую силу собирающей линзы $D = \\frac{1}{F}$, если её фокусное расстояние равно $F = 0.25$ м.",
          correctValue: 4,
          tolerancePercent: 2,
          unit: "дптр",
          points: 2,
          explanation: "$D = \\frac{1}{0.25} = 4$ дптр.",
        },
        {
          id: generateId("q"),
          type: "match",
          question: "Установите соответствие между физическими законами и формулами:",
          pairs: [
            { left: "Закон преломления (Снеллиуса)", right: "$\\frac{\\sin\\alpha}{\\sin\\gamma} = n_{21}$" },
            { left: "Формула тонкой линзы", right: "$\\frac{1}{F} = \\frac{1}{d} + \\frac{1}{f}$" },
            { left: "Оптическая сила линзы", right: "$D = \\frac{1}{F}$" },
          ],
          points: 2,
          explanation: "Основные формулы раздела «Геометрическая оптика».",
        },
      ],
    };
  }

  return {
    id: generateId("test"),
    title: "Геометриялық оптика — БЖБ №1 (Үлгі тест)",
    description:
      "Жарықтың шағылуы, сынуы және жұқа линза тақырыптары бойынша мұғалім құрастырған үлгі бақылау тесті.",
    author: "Физика пәні мұғалімі",
    moduleTag: "mod-1",
    passPercent: 70,
    timeLimitMin: 15,
    shuffleQuestions: false,
    showExplanations: true,
    createdAt: now,
    updatedAt: now,
    questions: [
      {
        id: generateId("q"),
        type: "single",
        question:
          "Жазық айнаға түсу бұрышы $\\alpha = 35^\\circ$ болса, сәуленің шағылу бұрышы $\\beta$ нешеге тең?",
        options: ["$35^\\circ$", "$55^\\circ$", "$70^\\circ$", "$90^\\circ$"],
        correct: 0,
        points: 1,
        explanation: "Жарықтың шағылу заңы бойынша шағылу бұрышы түсу бұрышына тең: $\\beta = \\alpha = 35^\\circ$.",
      },
      {
        id: generateId("q"),
        type: "multiple",
        question: "Толық ішкі шағылу құбылысына қатысты дұрыс тұжырымдарды белгілеңіз:",
        options: [
          "Жарық оптикалық тығызырақ ортадан тығыздығы азырақ ортаға өткенде байқалады ($n_1 > n_2$)",
          "Шекті бұрыш $\\sin\\alpha_0 = \\frac{n_2}{n_1}$ формуласымен анықталады",
          "Талшықты оптика (жарық өткізгіштер) осы құбылысқа негізделген",
          "Жарық ауадан шыныға өткенде кез келген бұрышта орындалады",
        ],
        correctIndices: [0, 1, 2],
        points: 2,
        explanation: "Толық ішкі шағылу тек $n_1 > n_2$ және $\\alpha \\ge \\alpha_0$ шартында жүреді.",
      },
      {
        id: generateId("q"),
        type: "numeric",
        question:
          "Фокус аралығы $F = 0.25$ м болатын жинағыш линзаның оптикалық күшін $D = \\frac{1}{F}$ есептеңіз.",
        correctValue: 4,
        tolerancePercent: 2,
        unit: "дптр",
        points: 2,
        explanation: "$D = \\frac{1}{0.25} = 4$ дптр.",
      },
      {
        id: generateId("q"),
        type: "match",
        question: "Физикалық заңдар мен олардың формулаларын сәйкестендіріңіз:",
        pairs: [
          { left: "Жарықтың сыну заңы (Снеллиус)", right: "$\\frac{\\sin\\alpha}{\\sin\\gamma} = n_{21}$" },
          { left: "Жұқа линза формуласы", right: "$\\frac{1}{F} = \\frac{1}{d} + \\frac{1}{f}$" },
          { left: "Линзаның оптикалық күші", right: "$D = \\frac{1}{F}$" },
        ],
        points: 2,
        explanation: "«Геометриялық оптика» тарауының негізгі формулалары.",
      },
    ],
  };
}

interface BankItem {
  sourceLabel: string;
  moduleId: string;
  question: CustomQuestion;
}

export default function TeacherTestsPage() {
  const router = useRouter();
  const {
    lang,
    customTests,
    customTestAttempts,
    saveCustomTest,
    deleteCustomTest,
    duplicateCustomTest,
    clearCustomTestAttempts,
    setPageContext,
  } = useApp();

  const isRu = lang === "ru";

  const [tab, setTab] = useState<"list" | "builder" | "results">("list");
  const [draft, setDraft] = useState<CustomTest>(() => createEmptyTest());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Share modal state
  const [shareModal, setShareModal] = useState<{
    test: CustomTest;
    url: string;
    copied: boolean;
  } | null>(null);

  // Question bank modal state
  const [bankOpen, setBankOpen] = useState(false);
  const [bankFilterMod, setBankFilterMod] = useState<string>("all");
  const [bankSearch, setBankSearch] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setPageContext({
      pageTitle: isRu
        ? "Конструктор тестов для учителя"
        : "Мұғалімге арналған тест конструкторы",
      summary: isRu
        ? `Создано тестов: ${customTests.length}, сохранено результатов: ${customTestAttempts.length}`
        : `Құрылған тесттер: ${customTests.length}, сақталған нәтижелер: ${customTestAttempts.length}`,
    });
  }, [isRu, customTests.length, customTestAttempts.length, setPageContext]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  // Build textbook question bank
  const textbookBank: BankItem[] = React.useMemo(() => {
    const list: BankItem[] = [];
    for (const [modId, qs] of Object.entries(MODULE_FINAL_TESTS)) {
      const modNum = modId.replace("mod-", "");
      for (const q of qs) {
        const mapped: CustomQuestion = {
          id: generateId("q"),
          type: q.type,
          question: q.question,
          explanation: q.explanation,
          points: q.type === "single" ? 1 : 2,
          ...(q.type === "single" ? { options: [...q.options], correct: q.correct } : {}),
          ...(q.type === "multiple"
            ? { options: [...q.options], correctIndices: [...q.correctIndices] }
            : {}),
          ...(q.type === "numeric"
            ? {
                correctValue: q.correctValue,
                tolerancePercent: q.tolerancePercent || 2,
                unit: q.unit || "",
              }
            : {}),
          ...(q.type === "match"
            ? { pairs: q.pairs.map((p) => ({ ...p })) }
            : {}),
        };
        list.push({
          sourceLabel: `Модуль ${modNum} · Қорытынды тест`,
          moduleId: modId,
          question: mapped,
        });
      }
    }
    for (const [secId, qs] of Object.entries(SECTION_MINI_TESTS)) {
      const modNum = secId.split(".")[0];
      const modId = `mod-${modNum}`;
      for (const mq of qs) {
        list.push({
          sourceLabel: `§ ${secId} · Мини-тест`,
          moduleId: modId,
          question: {
            id: generateId("q"),
            type: "single",
            question: mq.q,
            options: [...mq.options],
            correct: mq.correct,
            explanation: mq.explanation,
            points: 1,
          },
        });
      }
    }
    return list;
  }, []);

  const filteredBank = React.useMemo(() => {
    return textbookBank.filter((item) => {
      if (bankFilterMod !== "all" && item.moduleId !== bankFilterMod) return false;
      if (bankSearch.trim()) {
        const q = bankSearch.toLowerCase();
        return (
          item.question.question.toLowerCase().includes(q) ||
          item.sourceLabel.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [textbookBank, bankFilterMod, bankSearch]);

  const startCreateNew = () => {
    setEditingId(null);
    setDraft(createEmptyTest());
    setFormError(null);
    setTab("builder");
  };

  const startEdit = (test: CustomTest) => {
    setEditingId(test.id);
    setDraft(JSON.parse(JSON.stringify(test)));
    setFormError(null);
    setTab("builder");
  };

  const handleSaveDraft = async (afterAction?: "preview" | "share") => {
    const err = validateCustomTest(draft, lang);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    const cleaned = sanitizeTestForSave(draft);
    saveCustomTest(cleaned);
    setEditingId(cleaned.id);
    showToast(isRu ? "Тест успешно сохранён!" : "Тест сәтті сақталды!");

    if (afterAction === "preview") {
      router.push(`/tests/play?id=${encodeURIComponent(cleaned.id)}`);
      return;
    }
    if (afterAction === "share") {
      await openShareModal(cleaned);
      setTab("list");
      return;
    }
    setTab("list");
  };

  const openShareModal = async (test: CustomTest) => {
    const token = await encodeTestToToken(test);
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}/tests/play#d=${token}`;
    setShareModal({ test, url, copied: false });
  };

  const copyShareUrl = async () => {
    if (!shareModal) return;
    try {
      await navigator.clipboard.writeText(shareModal.url);
      setShareModal({ ...shareModal, copied: true });
      showToast(
        isRu
          ? "Ссылка скопирована! Отправьте её ученикам."
          : "Сілтеме көшірілді! Оқушыларға жібере аласыз."
      );
    } catch {
      showToast(
        isRu
          ? "Выделите и скопируйте ссылку вручную."
          : "Сілтемені қолмен белгілеп көшіріңіз."
      );
    }
  };

  const exportTestJson = (test: CustomTest) => {
    const blob = new Blob([JSON.stringify(test, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${test.title.slice(0, 40).replace(/[^\p{L}\p{N}_-]+/gu, "_") || "test"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.questions)) {
          showToast(
            isRu ? "Неверный формат JSON-файла теста." : "JSON файлының форматы дұрыс емес."
          );
          return;
        }
        const now = Date.now();
        const imported: CustomTest = {
          ...createEmptyTest(),
          ...parsed,
          id: generateId("test"),
          createdAt: now,
          updatedAt: now,
        };
        saveCustomTest(sanitizeTestForSave(imported));
        showToast(
          isRu
            ? `Тест «${imported.title}» импортирован!`
            : `«${imported.title}» тесті сәтті импортталды!`
        );
      } catch {
        showToast(isRu ? "Ошибка чтения JSON." : "JSON оқу қатесі.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const exportAttemptsCsv = () => {
    const header = [
      "Student",
      "Group",
      "Test",
      "Score (%)",
      "Correct",
      "Total",
      "Points",
      "Status",
      "Date",
    ];
    const rows = customTestAttempts.map((a) => [
      `"${a.studentName.replace(/"/g, '""')}"`,
      `"${a.studentGroup.replace(/"/g, '""')}"`,
      `"${a.testTitle.replace(/"/g, '""')}"`,
      a.scorePct,
      a.correctCount,
      a.totalCount,
      `${a.earnedPoints}/${a.totalPoints}`,
      a.passed ? "PASS" : "FAIL",
      `"${new Date(a.completedAt).toLocaleString()}"`,
    ]);
    const csv = "\uFEFF" + [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `optika-results-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Question editor mutations
  const updateQuestion = (qIdx: number, updater: (q: CustomQuestion) => CustomQuestion) => {
    setDraft((prev) => ({
      ...prev,
      questions: prev.questions.map((q, idx) => (idx === qIdx ? updater(q) : q)),
    }));
  };

  const changeQuestionType = (qIdx: number, newType: CustomQuestionType) => {
    updateQuestion(qIdx, (old) => {
      const fresh = createEmptyQuestion(newType);
      return {
        ...fresh,
        id: old.id,
        question: old.question,
        explanation: old.explanation,
        points: old.points,
        ...(newType === "single" && old.options?.length
          ? { options: old.options, correct: 0 }
          : {}),
        ...(newType === "multiple" && old.options?.length
          ? { options: old.options, correctIndices: [0] }
          : {}),
      };
    });
  };

  const moveQuestion = (qIdx: number, dir: -1 | 1) => {
    setDraft((prev) => {
      const target = qIdx + dir;
      if (target < 0 || target >= prev.questions.length) return prev;
      const arr = [...prev.questions];
      [arr[qIdx], arr[target]] = [arr[target], arr[qIdx]];
      return { ...prev, questions: arr };
    });
  };

  const duplicateQuestion = (qIdx: number) => {
    setDraft((prev) => {
      const copy: CustomQuestion = {
        ...JSON.parse(JSON.stringify(prev.questions[qIdx])),
        id: generateId("q"),
      };
      const arr = [...prev.questions];
      arr.splice(qIdx + 1, 0, copy);
      return { ...prev, questions: arr };
    });
  };

  const removeQuestion = (qIdx: number) => {
    setDraft((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, idx) => idx !== qIdx),
    }));
  };

  const addQuestionFromBank = (bankQ: CustomQuestion) => {
    const copy: CustomQuestion = {
      ...JSON.parse(JSON.stringify(bankQ)),
      id: generateId("q"),
    };
    setDraft((prev) => {
      const isOnlyBlankFirst =
        prev.questions.length === 1 &&
        !prev.questions[0].question.trim() &&
        (prev.questions[0].options || []).every((o) => !o.trim());
      return {
        ...prev,
        questions: isOnlyBlankFirst ? [copy] : [...prev.questions, copy],
      };
    });
    showToast(isRu ? "Вопрос добавлен в тест!" : "Сұрақ тестке қосылды!");
  };

  const moduleTagLabel = (tag: CustomTest["moduleTag"]) => {
    if (tag === "mod-1") return isRu ? "Модуль 1 · Геометрическая" : "Модуль 1 · Геометриялық";
    if (tag === "mod-2") return isRu ? "Модуль 2 · Волновая" : "Модуль 2 · Толқындық";
    if (tag === "mod-3") return isRu ? "Модуль 3 · Квантовая" : "Модуль 3 · Кванттық";
    return isRu ? "Авторский тест" : "Авторлық тест";
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-16 right-4 left-4 z-50 mx-auto max-w-md rounded-2xl border border-emerald-200 bg-emerald-600 px-4 py-3 text-center text-xs font-bold text-white shadow-xl sm:left-auto sm:text-left">
          {toast}
        </div>
      )}

      {/* Header Banner (Stitch _5 Calm Academic Style) */}
      <div className="rounded-2xl border border-outline-variant bg-surface p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-outline-variant bg-primary-container text-primary">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-[20px] font-bold tracking-tight text-on-surface sm:text-[26px]">
                {isRu ? "Конструктор тестов для учителя" : "Мұғалімге арналған тест конструкторы"}
              </h1>
              <p className="text-[13px] text-on-surface-variant">
                {isRu
                  ? "Создавайте тесты с формулами KaTeX, таймером и делитесь ссылкой с учениками"
                  : "Оптика бойынша бақылау тапсырмаларын құрастырып, студенттерге жылдам сілтеме арқылы таратыңыз"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={startCreateNew}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-[13px] font-semibold text-on-primary transition-colors hover:bg-sky-800 sm:flex-none"
            >
              <Plus className="h-4 w-4" />
              <span>{isRu ? "Создать тест" : "Жаңа тест құру"}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-outline-variant bg-surface px-3.5 py-2 text-[13px] font-semibold text-on-surface transition-colors hover:border-primary hover:text-primary"
            >
              <Upload className="h-4 w-4 text-primary" />
              <span>JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>
        </div>

        {/* Section Tabs */}
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-outline-variant pt-4 sm:flex">
          <button
            type="button"
            onClick={() => setTab("list")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-semibold transition-colors sm:px-4 ${
              tab === "list"
                ? "bg-primary-container text-on-primary-container"
                : "border border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-variant"
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {isRu ? `Мои тесты (${customTests.length})` : `Тесттерім (${customTests.length})`}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab("builder")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-semibold transition-colors sm:px-4 ${
              tab === "builder"
                ? "bg-primary-container text-on-primary-container"
                : "border border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-variant"
            }`}
          >
            <Edit3 className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {editingId ? (isRu ? "Редактор" : "Өңдеу") : "Конструктор"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab("results")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-semibold transition-colors sm:px-4 ${
              tab === "results"
                ? "bg-primary-container text-on-primary-container"
                : "border border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-variant"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {isRu
                ? `Результаты (${customTestAttempts.length})`
                : `Нәтижелер (${customTestAttempts.length})`}
            </span>
          </button>
        </div>
      </div>

      {/* TAB 1: TEACHER TESTS LIST */}
      {tab === "list" && (
        <div className="space-y-6">
          {customTests.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-6 text-center sm:p-10">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-sky-50 text-sky-600">
                <Sparkles className="h-7 w-7" />
              </div>
              <h2 className="mt-3 text-base font-extrabold text-slate-900 sm:text-lg">
                {isRu ? "У вас пока нет созданных тестов" : "Әзірге құрылған тесттеріңіз жоқ"}
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
                {isRu
                  ? "Создайте тест с нуля, добавьте готовые вопросы из учебника «Оптика» или загрузите готовый пример, чтобы сразу попробовать."
                  : "Нөлден бастап өз тестіңізді құрыңыз, «Оптика» оқулығы базасынан сұрақтар таңдаңыз немесе бірден үлгі тестті жүктеп көріңіз."}
              </p>
              <div className="mt-5 flex flex-col justify-center gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={startCreateNew}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-sky-500"
                >
                  <Plus className="h-4 w-4" />
                  <span>{isRu ? "Создать новый тест" : "Жаңа тест құру"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const sample = createSampleTest(lang);
                    saveCustomTest(sample);
                    showToast(
                      isRu ? "Пример теста добавлен!" : "Үлгі тест сәтті қосылды!"
                    );
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-sky-300 bg-sky-50 px-5 py-2.5 text-xs font-bold text-sky-700 transition hover:bg-sky-100"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{isRu ? "Загрузить пример теста" : "Үлгі тестті жүктеу"}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {customTests.map((test) => {
                const totalPoints = test.questions.reduce(
                  (sum, q) => sum + (q.points ?? 1),
                  0
                );
                const attemptCount = customTestAttempts.filter(
                  (a) => a.testId === test.id
                ).length;

                return (
                  <div
                    key={test.id}
                    className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-sky-400/60 sm:p-5"
                  >
                    <div>
                      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-lg bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-bold text-sky-700">
                          {moduleTagLabel(test.moduleTag)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                          <Clock className="h-3.5 w-3.5" />
                          {test.timeLimitMin > 0
                            ? `${test.timeLimitMin} мин`
                            : isRu
                            ? "Без лимита"
                            : "Шектеусіз"}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900">
                        {test.title}
                      </h3>
                      {test.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                          {test.description}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-600">
                        <span className="rounded-md bg-slate-100 px-2 py-1">
                          {test.questions.length} {isRu ? "вопр." : "сұрақ"}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-1">
                          {totalPoints} {isRu ? "балл." : "ұпай"}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-1">
                          {isRu ? "Порог" : "Шек"}: {test.passPercent}%
                        </span>
                        {attemptCount > 0 && (
                          <span className="rounded-md bg-emerald-50 px-2 py-1 text-emerald-700">
                            {attemptCount} {isRu ? "сдач" : "нәтиже"}
                          </span>
                        )}
                      </div>

                      {test.author && (
                        <p className="mt-2.5 text-[11px] text-slate-400">
                          {isRu ? "Автор:" : "Мұғалім:"} {test.author}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3.5">
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href={`/tests/play?id=${encodeURIComponent(test.id)}`}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-sky-500"
                        >
                          <Play className="h-3.5 w-3.5" />
                          <span>{isRu ? "Пройти" : "Тапсыру"}</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => openShareModal(test)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-teal-300 bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800 transition hover:bg-teal-100"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                          <span>{isRu ? "Ссылка" : "Сілтеме"}</span>
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-1 pt-1">
                        <button
                          type="button"
                          onClick={() => startEdit(test)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-sky-700"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>{isRu ? "Изменить" : "Өңдеу"}</span>
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              duplicateCustomTest(test.id);
                              showToast(
                                isRu ? "Копия теста создана" : "Тест көшірмесі жасалды"
                              );
                            }}
                            title={isRu ? "Дублировать" : "Көшірме жасау"}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => exportTestJson(test)}
                            title={isRu ? "Экспорт JSON" : "JSON жүктеу"}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-sky-700"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                window.confirm(
                                  isRu
                                    ? `Удалить тест «${test.title}»?`
                                    : `«${test.title}» тестін жоясыз ба?`
                                )
                              ) {
                                deleteCustomTest(test.id);
                                showToast(isRu ? "Тест удалён" : "Тест жойылды");
                              }
                            }}
                            title={isRu ? "Удалить" : "Жою"}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Built-in Textbook Module Final Tests Quick Access */}
          <section className="space-y-3 pt-2">
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              {isRu
                ? "Готовые итоговые тесты учебника «Оптика»"
                : "«Оптика» оқулығының дайын қорытынды тесттері"}
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {bookContent.modules.map((mod) => (
                <Link
                  key={mod.id}
                  href={`/modules/${mod.id}/test`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-sky-400"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-sky-600">
                      Модуль {mod.number} · 15 {isRu ? "вопр." : "сұрақ"}
                    </span>
                    <div className="mt-0.5 truncate text-xs font-bold text-slate-900 sm:text-sm">
                      {isRu ? mod.titleRu : mod.title}
                    </div>
                  </div>
                  <Award className="h-5 w-5 shrink-0 text-sky-600" />
                </Link>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: TEST BUILDER / EDITOR */}
      {tab === "builder" && (
        <div className="space-y-5">
          {/* Test Metadata Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
                {editingId
                  ? isRu
                    ? "Редактирование теста"
                    : "Тестті өңдеу"
                  : isRu
                  ? "Настройки нового теста"
                  : "Жаңа тест параметрлері"}
              </h2>
              <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700">
                {draft.questions.length} {isRu ? "вопр." : "сұрақ"} ·{" "}
                {draft.questions.reduce((s, q) => s + (q.points ?? 1), 0)}{" "}
                {isRu ? "балл." : "ұпай"}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1 sm:col-span-2">
                <span className="text-xs font-bold text-slate-700">
                  {isRu ? "Название теста *" : "Тест атауы *"}
                </span>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder={
                    isRu
                      ? "Например: Оптика — СОР №2 (Интерференция и дифракция)"
                      : "Мысалы: Оптика — БЖБ №2 (Интерференция және дифракция)"
                  }
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-slate-700">
                  {isRu ? "ФИО учителя" : "Мұғалімнің аты-жөні"}
                </span>
                <input
                  type="text"
                  value={draft.author}
                  onChange={(e) => setDraft({ ...draft, author: e.target.value })}
                  placeholder={
                    isRu ? "Например: Иванова А.С." : "Мысалы: Аманбаева М.К."
                  }
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-slate-700">
                  {isRu ? "Раздел / Модуль" : "Бөлім / Модуль"}
                </span>
                <select
                  value={draft.moduleTag}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      moduleTag: e.target.value as CustomTest["moduleTag"],
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                >
                  <option value="custom">
                    {isRu ? "Общий / Авторский" : "Жалпы / Авторлық"}
                  </option>
                  <option value="mod-1">
                    {isRu ? "Модуль 1: Геометрическая оптика" : "Модуль 1: Геометриялық оптика"}
                  </option>
                  <option value="mod-2">
                    {isRu ? "Модуль 2: Волновая оптика" : "Модуль 2: Толқындық оптика"}
                  </option>
                  <option value="mod-3">
                    {isRu ? "Модуль 3: Квантовая оптика" : "Модуль 3: Кванттық оптика"}
                  </option>
                </select>
              </label>

              <label className="block space-y-1 sm:col-span-2">
                <span className="text-xs font-bold text-slate-700">
                  {isRu ? "Описание / Инструкция для учеников" : "Сипаттама / Оқушыларға нұсқаулық"}
                </span>
                <textarea
                  rows={2}
                  value={draft.description}
                  onChange={(e) =>
                    setDraft({ ...draft, description: e.target.value })
                  }
                  placeholder={
                    isRu
                      ? "Краткое описание темы или правила прохождения..."
                      : "Тақырып туралы қысқаша мәлімет немесе орындау ережелері..."
                  }
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-slate-700">
                  {isRu ? "Проходной балл (%)" : "Өту шегі (%)"}
                </span>
                <input
                  type="number"
                  min={10}
                  max={100}
                  step={5}
                  value={draft.passPercent}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      passPercent: Math.max(10, Math.min(100, Number(e.target.value) || 70)),
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-slate-700">
                  {isRu ? "Ограничение времени" : "Уақыт шектеуі"}
                </span>
                <select
                  value={draft.timeLimitMin}
                  onChange={(e) =>
                    setDraft({ ...draft, timeLimitMin: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                >
                  <option value={0}>{isRu ? "Без ограничения" : "Шектеусіз"}</option>
                  <option value={5}>5 мин</option>
                  <option value={10}>10 мин</option>
                  <option value={15}>15 мин</option>
                  <option value={20}>20 мин</option>
                  <option value={30}>30 мин</option>
                  <option value={45}>45 мин</option>
                  <option value={60}>60 мин</option>
                </select>
              </label>

              <div className="flex flex-wrap gap-4 pt-1 sm:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={draft.shuffleQuestions}
                    onChange={(e) =>
                      setDraft({ ...draft, shuffleQuestions: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-sky-600"
                  />
                  <span>
                    {isRu ? "Перемешивать порядок вопросов" : "Сұрақтар ретін араластыру"}
                  </span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={draft.showExplanations}
                    onChange={(e) =>
                      setDraft({ ...draft, showExplanations: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-sky-600"
                  />
                  <span>
                    {isRu
                      ? "Показывать правильные ответы и пояснения после сдачи"
                      : "Аяқтаған соң дұрыс жауап пен түсіндірмені көрсету"}
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Questions List */}
          <div className="space-y-4">
            {draft.questions.map((q, qIdx) => (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
              >
                {/* Question Card Header */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-sky-600 px-2.5 py-1 text-xs font-extrabold text-white">
                      №{qIdx + 1}
                    </span>
                    <select
                      value={q.type}
                      onChange={(e) =>
                        changeQuestionType(qIdx, e.target.value as CustomQuestionType)
                      }
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                    >
                      <option value="single">
                        {isRu ? "Один ответ" : "Бір жауапты"}
                      </option>
                      <option value="multiple">
                        {isRu ? "Несколько ответов" : "Көп жауапты"}
                      </option>
                      <option value="numeric">
                        {isRu ? "Числовой ответ (±%)" : "Сандық есеп (±%)"}
                      </option>
                      <option value="match">
                        {isRu ? "Соответствие пар" : "Сәйкестендіру"}
                      </option>
                    </select>

                    <select
                      value={q.points ?? 1}
                      onChange={(e) =>
                        updateQuestion(qIdx, (item) => ({
                          ...item,
                          points: Number(e.target.value),
                        }))
                      }
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      {[1, 2, 3, 5].map((pt) => (
                        <option key={pt} value={pt}>
                          {pt} {isRu ? "б." : "ұпай"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={qIdx === 0}
                      onClick={() => moveQuestion(qIdx, -1)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                      title={isRu ? "Вверх" : "Жоғары"}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={qIdx === draft.questions.length - 1}
                      onClick={() => moveQuestion(qIdx, 1)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                      title={isRu ? "Вниз" : "Төмен"}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateQuestion(qIdx)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                      title={isRu ? "Дублировать вопрос" : "Сұрақты көшіру"}
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={draft.questions.length <= 1}
                      onClick={() => removeQuestion(qIdx)}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 disabled:opacity-30"
                      title={isRu ? "Удалить вопрос" : "Сұрақты жою"}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Question Text + Formula Chips */}
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    value={q.question}
                    onChange={(e) =>
                      updateQuestion(qIdx, (item) => ({
                        ...item,
                        question: e.target.value,
                      }))
                    }
                    placeholder={
                      isRu
                        ? "Введите текст вопроса (для формул используйте $...$, например $\\lambda = 500$ нм)..."
                        : "Сұрақ мәтінін жазыңыз (формулалар үшін $...$ қолданыңыз, мысалы $\\lambda = 500$ нм)..."
                    }
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                  />

                  {/* Quick LaTeX formula chips */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-400">
                      {isRu ? "Формулы:" : "Формулалар:"}
                    </span>
                    {MATH_CHIPS.map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() =>
                          updateQuestion(qIdx, (item) => ({
                            ...item,
                            question: item.question
                              ? `${item.question} ${chip.snippet}`
                              : chip.snippet,
                          }))
                        }
                        className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 hover:border-sky-400 hover:bg-sky-50"
                      >
                        + {chip.label}
                      </button>
                    ))}
                  </div>

                  {/* Live KaTeX Preview if formula present */}
                  {q.question.includes("$") && (
                    <div className="rounded-xl border border-sky-200 bg-sky-50/50 px-3 py-2 text-xs text-slate-800">
                      <span className="mr-2 text-[10px] font-bold uppercase text-sky-600">
                        {isRu ? "Предпросмотр:" : "Алдын ала көру:"}
                      </span>
                      <MathText text={q.question} />
                    </div>
                  )}
                </div>

                {/* Type-Specific Answer Editor */}
                <div className="mt-4">
                  {/* Single Choice */}
                  {q.type === "single" && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-600">
                        {isRu
                          ? "Варианты ответов (отметьте один правильный):"
                          : "Жауап нұсқалары (бір дұрыс жауапты белгілеңіз):"}
                      </div>
                      {(q.options || []).map((opt, oIdx) => {
                        const isCorrect = q.correct === oIdx;
                        return (
                          <div key={oIdx} className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuestion(qIdx, (item) => ({
                                  ...item,
                                  correct: oIdx,
                                }))
                              }
                              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 transition ${
                                isCorrect
                                  ? "border-emerald-600 bg-emerald-600 text-white"
                                  : "border-slate-300 bg-white text-transparent hover:border-emerald-400"
                              }`}
                              title={isRu ? "Отметить правильным" : "Дұрыс жауап"}
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) =>
                                updateQuestion(qIdx, (item) => {
                                  const next = [...(item.options || [])];
                                  next[oIdx] = e.target.value;
                                  return { ...item, options: next };
                                })
                              }
                              placeholder={`${isRu ? "Вариант" : "Нұсқа"} ${oIdx + 1}`}
                              className={`flex-1 rounded-xl border px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none ${
                                isCorrect
                                  ? "border-emerald-400 bg-emerald-50/40 font-semibold"
                                  : "border-slate-300 bg-slate-50"
                              }`}
                            />
                            {(q.options?.length || 0) > 2 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuestion(qIdx, (item) => {
                                    const next = (item.options || []).filter(
                                      (_, i) => i !== oIdx
                                    );
                                    const curC = item.correct ?? 0;
                                    const nextC =
                                      curC === oIdx
                                        ? 0
                                        : curC > oIdx
                                        ? curC - 1
                                        : curC;
                                    return { ...item, options: next, correct: nextC };
                                  })
                                }
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                      {(q.options?.length || 0) < 6 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateQuestion(qIdx, (item) => ({
                              ...item,
                              options: [...(item.options || []), ""],
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-sky-600 hover:bg-sky-50"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{isRu ? "Добавить вариант" : "Нұсқа қосу"}</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Multiple Choice */}
                  {q.type === "multiple" && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-600">
                        {isRu
                          ? "Варианты ответов (отметьте все правильные):"
                          : "Жауап нұсқалары (барлық дұрыс жауаптарды белгілеңіз):"}
                      </div>
                      {(q.options || []).map((opt, oIdx) => {
                        const isChecked = (q.correctIndices || []).includes(oIdx);
                        return (
                          <div key={oIdx} className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuestion(qIdx, (item) => {
                                  const cur = item.correctIndices || [];
                                  const next = cur.includes(oIdx)
                                    ? cur.filter((x) => x !== oIdx)
                                    : [...cur, oIdx];
                                  return { ...item, correctIndices: next };
                                })
                              }
                              className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 transition ${
                                isChecked
                                  ? "border-emerald-600 bg-emerald-600 text-white"
                                  : "border-slate-300 bg-white text-transparent hover:border-emerald-400"
                              }`}
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) =>
                                updateQuestion(qIdx, (item) => {
                                  const next = [...(item.options || [])];
                                  next[oIdx] = e.target.value;
                                  return { ...item, options: next };
                                })
                              }
                              placeholder={`${isRu ? "Вариант" : "Нұсқа"} ${oIdx + 1}`}
                              className={`flex-1 rounded-xl border px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none ${
                                isChecked
                                  ? "border-emerald-400 bg-emerald-50/40 font-semibold"
                                  : "border-slate-300 bg-slate-50"
                              }`}
                            />
                            {(q.options?.length || 0) > 2 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuestion(qIdx, (item) => {
                                    const next = (item.options || []).filter(
                                      (_, i) => i !== oIdx
                                    );
                                    const nextIndices = (item.correctIndices || [])
                                      .filter((x) => x !== oIdx)
                                      .map((x) => (x > oIdx ? x - 1 : x));
                                    return {
                                      ...item,
                                      options: next,
                                      correctIndices: nextIndices,
                                    };
                                  })
                                }
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                      {(q.options?.length || 0) < 6 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateQuestion(qIdx, (item) => ({
                              ...item,
                              options: [...(item.options || []), ""],
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-sky-600 hover:bg-sky-50"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{isRu ? "Добавить вариант" : "Нұсқа қосу"}</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Numeric */}
                  {q.type === "numeric" && (
                    <div className="grid gap-3 sm:grid-cols-3">
                      <label className="block space-y-1">
                        <span className="text-xs font-bold text-slate-600">
                          {isRu ? "Правильное число *" : "Дұрыс сандық мән *"}
                        </span>
                        <input
                          type="number"
                          step="any"
                          value={q.correctValue ?? 0}
                          onChange={(e) =>
                            updateQuestion(qIdx, (item) => ({
                              ...item,
                              correctValue: Number(e.target.value),
                            }))
                          }
                          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-bold text-slate-600">
                          {isRu ? "Единица измерения" : "Өлшем бірлігі"}
                        </span>
                        <input
                          type="text"
                          value={q.unit || ""}
                          onChange={(e) =>
                            updateQuestion(qIdx, (item) => ({
                              ...item,
                              unit: e.target.value,
                            }))
                          }
                          placeholder="см, дптр, нм, °..."
                          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-bold text-slate-600">
                          {isRu ? "Погрешность (±%)" : "Дәлдік шегі (±%)"}
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={20}
                          step={0.5}
                          value={q.tolerancePercent ?? 2}
                          onChange={(e) =>
                            updateQuestion(qIdx, (item) => ({
                              ...item,
                              tolerancePercent: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900"
                        />
                      </label>
                    </div>
                  )}

                  {/* Match Pairs */}
                  {q.type === "match" && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-600">
                        {isRu
                          ? "Пары соответствия (у ученика правая колонка перемешается автоматически):"
                          : "Сәйкестендіру жұптары (оқушыда оң жақ баған автоматты араласады):"}
                      </div>
                      {(q.pairs || []).map((pair, pIdx) => (
                        <div
                          key={pIdx}
                          className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_1fr_auto]"
                        >
                          <input
                            type="text"
                            value={pair.left}
                            onChange={(e) =>
                              updateQuestion(qIdx, (item) => {
                                const next = [...(item.pairs || [])];
                                next[pIdx] = { ...next[pIdx], left: e.target.value };
                                return { ...item, pairs: next };
                              })
                            }
                            placeholder={`${isRu ? "Левая часть" : "Сол жақ"} ${pIdx + 1}`}
                            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900"
                          />
                          <input
                            type="text"
                            value={pair.right}
                            onChange={(e) =>
                              updateQuestion(qIdx, (item) => {
                                const next = [...(item.pairs || [])];
                                next[pIdx] = { ...next[pIdx], right: e.target.value };
                                return { ...item, pairs: next };
                              })
                            }
                            placeholder={`${isRu ? "Соответствие" : "Сәйкес жауап"} ${pIdx + 1}`}
                            className="rounded-xl border border-emerald-300 bg-emerald-50/30 px-3 py-2 text-xs text-slate-900"
                          />
                          {(q.pairs?.length || 0) > 2 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateQuestion(qIdx, (item) => ({
                                  ...item,
                                  pairs: (item.pairs || []).filter((_, i) => i !== pIdx),
                                }))
                              }
                              className="justify-self-end rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                      {(q.pairs?.length || 0) < 6 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateQuestion(qIdx, (item) => ({
                              ...item,
                              pairs: [...(item.pairs || []), { left: "", right: "" }],
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-sky-600 hover:bg-sky-50"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{isRu ? "Добавить пару" : "Жұп қосу"}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Explanation */}
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <input
                    type="text"
                    value={q.explanation || ""}
                    onChange={(e) =>
                      updateQuestion(qIdx, (item) => ({
                        ...item,
                        explanation: e.target.value,
                      }))
                    }
                    placeholder={
                      isRu
                        ? "Пояснение к правильному ответу (необязательно)..."
                        : "Дұрыс жауапқа түсіндірме (міндетті емес)..."
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-700 focus:border-sky-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Add Question Toolbar */}
          <div className="rounded-2xl border border-dashed border-sky-300 bg-sky-50/40 p-4">
            <div className="mb-2.5 text-xs font-bold text-sky-800">
              {isRu ? "Добавить вопрос:" : "Жаңа сұрақ қосу:"}
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { type: "single", kk: "+ Бір жауапты", ru: "+ Один ответ" },
                  { type: "multiple", kk: "+ Көп жауапты", ru: "+ Несколько" },
                  { type: "numeric", kk: "+ Сандық есеп", ru: "+ Числовой" },
                  { type: "match", kk: "+ Сәйкестендіру", ru: "+ Соответствие" },
                ] as const
              ).map((btn) => (
                <button
                  key={btn.type}
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      questions: [...prev.questions, createEmptyQuestion(btn.type)],
                    }))
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 shadow-sm transition hover:border-sky-400 hover:text-sky-700 active:scale-95"
                >
                  {isRu ? btn.ru : btn.kk}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setBankOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-100 active:scale-95"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>
                  {isRu
                    ? `Выбрать из учебника (${textbookBank.length})`
                    : `Оқулық базасынан таңдау (${textbookBank.length})`}
                </span>
              </button>
            </div>
          </div>

          {/* Validation Error */}
          {formError && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
              ⚠ {formError}
            </div>
          )}

          {/* Save Actions Bar */}
          <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => setTab("list")}
              className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              {isRu ? "Отмена" : "Болдырмау"}
            </button>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => handleSaveDraft()}
                className="rounded-xl border border-sky-300 bg-sky-50 px-4 py-2.5 text-xs font-bold text-sky-700 hover:bg-sky-100"
              >
                {isRu ? "Сохранить" : "Сақтау"}
              </button>
              <button
                type="button"
                onClick={() => handleSaveDraft("preview")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{isRu ? "Сохранить и пройти" : "Сақтау және тексеру"}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSaveDraft("share")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:opacity-95"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>
                  {isRu ? "Сохранить и получить ссылку" : "Сақтау және сілтеме алу"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ATTEMPTS / RESULTS */}
      {tab === "results" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
                {isRu ? "Журнал результатов" : "Тест нәтижелері журналы"}
              </h2>
              <p className="text-xs text-slate-500">
                {isRu
                  ? "Все попытки прохождения авторских тестов на этом устройстве"
                  : "Осы құрылғыда тапсырылған барлық авторлық тест нәтижелері"}
              </p>
            </div>
            {customTestAttempts.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={exportAttemptsCsv}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Excel / CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        isRu
                          ? "Очистить весь журнал результатов?"
                          : "Барлық нәтижелер журналын тазартасыз ба?"
                      )
                    ) {
                      clearCustomTestAttempts();
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{isRu ? "Очистить" : "Тазарту"}</span>
                </button>
              </div>
            )}
          </div>

          {customTestAttempts.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center text-xs text-slate-500">
              {isRu
                ? "Пока нет пройденных тестов. Когда ученик сдаст тест на этом устройстве, результат появится здесь."
                : "Әзірге тапсырылған нәтижелер жоқ. Оқушы тестті аяқтаған соң нәтижесі осында сақталады."}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th className="p-3">{isRu ? "Ученик" : "Оқушы"}</th>
                    <th className="p-3">{isRu ? "Группа" : "Тобы / Сынып"}</th>
                    <th className="p-3">{isRu ? "Тест" : "Тест"}</th>
                    <th className="p-3">{isRu ? "Результат" : "Нәтиже"}</th>
                    <th className="p-3">{isRu ? "Дата" : "Күні"}</th>
                  </tr>
                </thead>
                <tbody>
                  {customTestAttempts.map((a) => (
                    <tr
                      key={a.id}
                      className="border-t border-slate-200 bg-white hover:bg-slate-50"
                    >
                      <td className="p-3 font-bold text-slate-900">
                        {a.studentName || "—"}
                      </td>
                      <td className="p-3 text-slate-600">{a.studentGroup || "—"}</td>
                      <td className="p-3 text-slate-800">{a.testTitle}</td>
                      <td className="p-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                            a.passed
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {a.passed ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" />
                          )}
                          {a.scorePct}% ({a.earnedPoints}/{a.totalPoints})
                        </span>
                      </td>
                      <td className="p-3 whitespace-nowrap text-slate-500">
                        {new Date(a.completedAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SHARE LINK MODAL */}
      {shareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {isRu ? "Ссылка на тест для учеников" : "Оқушыларға арналған тест сілтемесі"}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {shareModal.test.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShareModal(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50/60 p-3 text-xs text-sky-900">
              {isRu
                ? "Все вопросы и настройки зашиты прямо в ссылку — ученики могут открыть её на любом телефоне без регистрации и сразу сдать тест!"
                : "Барлық сұрақтар мен баптаулар сілтеме ішіне сақталған — оқушылар кез келген телефоннан тіркеусіз ашып, бірден тест тапсыра алады!"}
            </div>

            <div className="mt-3">
              <textarea
                readOnly
                rows={3}
                value={shareModal.url}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-mono text-[11px] text-slate-700 focus:outline-none"
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={copyShareUrl}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-sky-500"
              >
                {shareModal.copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>{isRu ? "Скопировано!" : "Көшірілді!"}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>{isRu ? "Скопировать ссылку" : "Сілтемені көшіру"}</span>
                  </>
                )}
              </button>

              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `${shareModal.test.title}\n${shareModal.url}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
              >
                <Send className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* TEXTBOOK QUESTION BANK MODAL */}
      {bankOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-sm sm:p-6">
          <div className="flex max-h-[88dvh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
                  {isRu
                    ? "База вопросов учебника «Оптика»"
                    : "«Оптика» оқулығының сұрақтар базасы"}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {isRu
                    ? "Нажмите «+ Добавить», чтобы включить готовый вопрос в ваш тест"
                    : "Дайын сұрақты өз тестіңізге қосу үшін «+ Қосу» батырмасын басыңыз"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBankOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2.5 border-b border-slate-200 bg-slate-50 px-4 py-3">
              <div className="relative">
                <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={bankSearch}
                  onChange={(e) => setBankSearch(e.target.value)}
                  placeholder={isRu ? "Поиск вопроса..." : "Сұрақты іздеу..."}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", label: isRu ? "Все" : "Барлығы" },
                  { id: "mod-1", label: "Модуль 1" },
                  { id: "mod-2", label: "Модуль 2" },
                  { id: "mod-3", label: "Модуль 3" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setBankFilterMod(f.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      bankFilterMod === f.id
                        ? "bg-sky-600 text-white"
                        : "border border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {filteredBank.slice(0, 80).map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:items-start"
                >
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-700">
                        {item.sourceLabel}
                      </span>
                      <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                        {item.question.type}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-800">
                      <MathText text={item.question.question} />
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addQuestionFromBank(item.question)}
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-500"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{isRu ? "Добавить" : "Қосу"}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
