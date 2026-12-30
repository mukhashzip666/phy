"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { UI_STRINGS } from "@/data/testsData";
import {
  CustomTest,
  CustomTestAttempt,
  generateId,
} from "@/lib/customTests";

export type Lang = "kk" | "ru";
export type ThemeMode = "dark" | "light";

export interface ChatMsg {
  role: "user" | "assistant";
  text: string;
}

export interface PageContextInfo {
  pageTitle: string;
  sectionId?: string;
  labId?: number;
  summary?: string;
}

interface StoredProgress {
  lang: Lang;
  theme: ThemeMode;
  readSections: string[];
  miniTestScores: Record<string, number>;
  finalTestScores: Record<string, number>;
  completedLabs: number[];
  solvedProblems: string[];
  chatMessages: ChatMsg[];
  reviewAnswers: Record<string, string>;
  studentInfo: { fullName: string; group: string };
}

const STORAGE_KEY = "optika_lms_progress_v1";
const TEACHER_TESTS_KEY = "optika_teacher_tests_v1";
const TEACHER_ATTEMPTS_KEY = "optika_teacher_attempts_v1";

const DEFAULT_PROGRESS: StoredProgress = {
  lang: "kk",
  theme: "light",
  readSections: [],
  miniTestScores: {},
  finalTestScores: {},
  completedLabs: [],
  solvedProblems: [],
  chatMessages: [],
  reviewAnswers: {},
  studentInfo: { fullName: "", group: "" },
};

interface AppContextValue extends StoredProgress {
  t: typeof UI_STRINGS.kk;
  setLang: (lang: Lang) => void;
  toggleTheme: () => void;
  markSectionRead: (sectionId: string) => void;
  saveMiniTestScore: (sectionId: string, scorePercent: number) => void;
  saveFinalTestScore: (moduleId: string, scorePercent: number) => void;
  markLabCompleted: (labId: number) => void;
  markProblemSolved: (problemId: string) => void;
  saveReviewAnswer: (key: string, val: string) => void;
  setStudentInfo: (info: { fullName: string; group: string }) => void;
  resetAllProgress: () => void;
  isModuleUnlocked: (moduleId: string) => boolean;
  getModuleProgress: (moduleId: string, sectionIds: string[]) => number;
  overallProgress: number;
  // AI Tutor Widget controls
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  chatSplit: boolean;
  setChatSplit: (split: boolean) => void;
  chatLoading: boolean;
  sendAiMessage: (message: string, customContext?: string) => Promise<void>;
  askAiAbout: (prompt: string) => void;
  clearChat: () => void;
  pageContext: PageContextInfo;
  setPageContext: (ctx: PageContextInfo) => void;
  // Teacher custom tests & attempts
  customTests: CustomTest[];
  customTestAttempts: CustomTestAttempt[];
  saveCustomTest: (test: CustomTest) => void;
  deleteCustomTest: (testId: string) => void;
  duplicateCustomTest: (testId: string) => CustomTest | null;
  saveCustomTestAttempt: (attempt: CustomTestAttempt) => void;
  clearCustomTestAttempts: (testId?: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoredProgress>(DEFAULT_PROGRESS);
  const [customTests, setCustomTests] = useState<CustomTest[]>([]);
  const [customTestAttempts, setCustomTestAttempts] = useState<CustomTestAttempt[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatSplit, setChatSplit] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [pageContext, setPageContext] = useState<PageContextInfo>({
    pageTitle: "Басты бет",
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setState((prev) => ({
          ...prev,
          ...parsed,
          solvedProblems: Array.isArray(parsed.solvedProblems)
            ? parsed.solvedProblems
            : [],
          studentInfo: parsed.studentInfo || { fullName: "", group: "" },
        }));
      } else if (
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-color-scheme: dark)").matches
      ) {
        setState((prev) => ({ ...prev, theme: "dark" }));
      }
      const rawTests = localStorage.getItem(TEACHER_TESTS_KEY);
      if (rawTests) {
        const parsedTests = JSON.parse(rawTests);
        if (Array.isArray(parsedTests)) {
          setCustomTests(parsedTests);
        }
      }
      const rawAttempts = localStorage.getItem(TEACHER_ATTEMPTS_KEY);
      if (rawAttempts) {
        const parsedAttempts = JSON.parse(rawAttempts);
        if (Array.isArray(parsedAttempts)) {
          setCustomTestAttempts(parsedAttempts);
        }
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    if (state.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [state.theme, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(TEACHER_TESTS_KEY, JSON.stringify(customTests));
    } catch {
      // ignore
    }
  }, [customTests, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(TEACHER_ATTEMPTS_KEY, JSON.stringify(customTestAttempts));
    } catch {
      // ignore
    }
  }, [customTestAttempts, hydrated]);

  const setLang = useCallback((lang: Lang) => {
    setState((s) => ({ ...s, lang }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((s) => ({ ...s, theme: s.theme === "dark" ? "light" : "dark" }));
  }, []);

  const markSectionRead = useCallback((sectionId: string) => {
    setState((s) => ({
      ...s,
      readSections: s.readSections.includes(sectionId)
        ? s.readSections
        : [...s.readSections, sectionId],
    }));
  }, []);

  const saveMiniTestScore = useCallback((sectionId: string, scorePercent: number) => {
    setState((s) => ({
      ...s,
      readSections: s.readSections.includes(sectionId)
        ? s.readSections
        : [...s.readSections, sectionId],
      miniTestScores: {
        ...s.miniTestScores,
        [sectionId]: Math.max(s.miniTestScores[sectionId] ?? 0, scorePercent),
      },
    }));
  }, []);

  const saveFinalTestScore = useCallback((moduleId: string, scorePercent: number) => {
    setState((s) => ({
      ...s,
      finalTestScores: {
        ...s.finalTestScores,
        [moduleId]: Math.max(s.finalTestScores[moduleId] ?? 0, scorePercent),
      },
    }));
  }, []);

  const markLabCompleted = useCallback((labId: number) => {
    setState((s) => ({
      ...s,
      completedLabs: s.completedLabs.includes(labId)
        ? s.completedLabs
        : [...s.completedLabs, labId],
    }));
  }, []);

  const markProblemSolved = useCallback((problemId: string) => {
    setState((s) => ({
      ...s,
      solvedProblems: s.solvedProblems.includes(problemId)
        ? s.solvedProblems
        : [...s.solvedProblems, problemId],
    }));
  }, []);

  const saveReviewAnswer = useCallback((key: string, val: string) => {
    setState((s) => ({
      ...s,
      reviewAnswers: { ...s.reviewAnswers, [key]: val },
    }));
  }, []);

  const setStudentInfo = useCallback((info: { fullName: string; group: string }) => {
    setState((s) => ({ ...s, studentInfo: info }));
  }, []);

  const resetAllProgress = useCallback(() => {
    setState(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const isModuleUnlocked = useCallback(
    (_moduleId: string) => {
      return true;
    },
    []
  );

  const getModuleProgress = useCallback(
    (moduleId: string, sectionIds: string[]) => {
      if (!sectionIds.length) return 0;
      const readCount = sectionIds.filter((id) => state.readSections.includes(id)).length;
      const miniPassed = sectionIds.filter((id) => (state.miniTestScores[id] ?? 0) >= 60).length;
      const finalPassed = (state.finalTestScores[moduleId] ?? 0) >= 70 ? 1 : 0;
      const totalUnits = sectionIds.length * 2 + 1;
      return Math.round(((readCount + miniPassed + finalPassed) / totalUnits) * 100);
    },
    [state.readSections, state.miniTestScores, state.finalTestScores]
  );

  // Total 20 sections + 3 final tests (x3) + 12 labs = 41 milestones
  const overallProgress = React.useMemo(() => {
    const readScore = Math.min(20, state.readSections.length);
    const finalPassed = ["mod-1", "mod-2", "mod-3"].filter(
      (m) => (state.finalTestScores[m] ?? 0) >= 70
    ).length;
    const labsDone = Math.min(12, state.completedLabs.length);
    return Math.round(((readScore + finalPassed * 3 + labsDone) / 41) * 100);
  }, [state.readSections, state.finalTestScores, state.completedLabs]);

  const sendAiMessage = useCallback(
    async (message: string, customContext?: string) => {
      const clean = message.trim();
      if (!clean || chatLoading) return;
      const historySnapshot = state.chatMessages.slice(-10);
      setState((s) => ({
        ...s,
        chatMessages: [...s.chatMessages, { role: "user", text: clean }],
      }));
      setChatLoading(true);
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: clean,
            history: historySnapshot,
            pageContext: {
              ...pageContext,
              summary: customContext || pageContext.summary || "",
            },
          }),
        });
        const data = await res.json();
        const replyText =
          data?.reply ||
          data?.error ||
          "Кешіріңіз, уақытша жауап алу мүмкін болмады.";
        setState((s) => ({
          ...s,
          chatMessages: [...s.chatMessages, { role: "assistant", text: replyText }],
        }));
      } catch {
        setState((s) => ({
          ...s,
          chatMessages: [
            ...s.chatMessages,
            {
              role: "assistant",
              text: "Желілік қате орын алды. Қайталап көріңіз.",
            },
          ],
        }));
      } finally {
        setChatLoading(false);
      }
    },
    [chatLoading, state.chatMessages, pageContext]
  );

  const askAiAbout = useCallback(
    (prompt: string) => {
      setChatOpen(true);
      sendAiMessage(prompt);
    },
    [sendAiMessage]
  );

  const clearChat = useCallback(() => {
    setState((s) => ({ ...s, chatMessages: [] }));
  }, []);

  const saveCustomTest = useCallback((test: CustomTest) => {
    setCustomTests((prev) => {
      const exists = prev.some((item) => item.id === test.id);
      if (exists) {
        return prev.map((item) => (item.id === test.id ? test : item));
      }
      return [test, ...prev];
    });
  }, []);

  const deleteCustomTest = useCallback((testId: string) => {
    setCustomTests((prev) => prev.filter((item) => item.id !== testId));
  }, []);

  const duplicateCustomTest = useCallback(
    (testId: string): CustomTest | null => {
      const original = customTests.find((item) => item.id === testId);
      if (!original) return null;
      const now = Date.now();
      const copy: CustomTest = {
        ...original,
        id: generateId("test"),
        title: `${original.title} (көшірме)`,
        questions: original.questions.map((q) => ({ ...q, id: generateId("q") })),
        createdAt: now,
        updatedAt: now,
      };
      setCustomTests((prev) => [copy, ...prev]);
      return copy;
    },
    [customTests]
  );

  const saveCustomTestAttempt = useCallback((attempt: CustomTestAttempt) => {
    setCustomTestAttempts((prev) => [attempt, ...prev].slice(0, 200));
  }, []);

  const clearCustomTestAttempts = useCallback((testId?: string) => {
    if (!testId) {
      setCustomTestAttempts([]);
    } else {
      setCustomTestAttempts((prev) => prev.filter((a) => a.testId !== testId));
    }
  }, []);

  const value: AppContextValue = {
    ...state,
    t: UI_STRINGS[state.lang],
    setLang,
    toggleTheme,
    markSectionRead,
    saveMiniTestScore,
    saveFinalTestScore,
    markLabCompleted,
    markProblemSolved,
    saveReviewAnswer,
    setStudentInfo,
    resetAllProgress,
    isModuleUnlocked,
    getModuleProgress,
    overallProgress,
    chatOpen,
    setChatOpen,
    chatSplit,
    setChatSplit,
    chatLoading,
    sendAiMessage,
    askAiAbout,
    clearChat,
    pageContext,
    setPageContext,
    customTests,
    customTestAttempts,
    saveCustomTest,
    deleteCustomTest,
    duplicateCustomTest,
    saveCustomTestAttempt,
    clearCustomTestAttempts,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
