"use client";

import React, { useState, useRef, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { MathText } from "@/components/MathText";
import {
  Sparkles,
  X,
  PanelRightClose,
  PanelRightOpen,
  Trash2,
  Send,
} from "lucide-react";

export function AiTutorWidget() {
  const {
    lang,
    chatOpen,
    setChatOpen,
    chatSplit,
    setChatSplit,
    chatMessages,
    chatLoading,
    sendAiMessage,
    clearChat,
    pageContext,
  } = useApp();

  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, chatLoading, chatOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || chatLoading) return;
    const text = input;
    setInput("");
    sendAiMessage(text);
  };

  const quickPrompts =
    lang === "ru"
      ? [
          "Объясни основные формулы этой темы",
          "Как изменится результат опыта при изменении параметров?",
          "Помоги пошагово решить задачу по этому параграфу",
        ]
      : [
          "Осы тақырыптың негізгі формулаларын түсіндір",
          "Тәжірибеде параметрлерді өзгерткенде нәтиже қалай өзгереді?",
          "Осы параграф бойынша есеп шығаруға қадамдық көмек бер",
        ];

  if (!chatOpen) {
    return (
      <button
        type="button"
        onClick={() => setChatOpen(true)}
        className="no-print fixed right-6 bottom-6 z-40 hidden items-center gap-2 rounded-full border border-outline-variant bg-surface px-4 py-2.5 text-[13px] font-semibold text-on-surface shadow-sm transition-colors duration-150 hover:border-primary hover:text-primary md:inline-flex"
      >
        <Sparkles className="h-4 w-4 text-primary" />
        <span>Зерде AI · {lang === "ru" ? "Помощник" : "Көмекші"}</span>
      </button>
    );
  }

  const containerClasses = chatSplit
    ? "fixed inset-0 z-50 flex flex-col bg-surface sm:inset-auto sm:top-16 sm:right-0 sm:bottom-0 sm:w-full sm:max-w-md sm:border-l sm:border-outline-variant"
    : "fixed inset-0 z-50 flex h-[100dvh] w-full flex-col bg-surface sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[560px] sm:max-h-[82vh] sm:w-[410px] sm:rounded-2xl sm:border sm:border-outline-variant sm:shadow-sm";

  return (
    <aside className={containerClasses}>
      {/* Solid Academic Header */}
      <div className="flex items-center justify-between border-b border-outline-variant bg-surface px-4 py-3 sm:rounded-t-2xl">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-outline-variant bg-primary-container text-primary">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <strong className="text-[14px] font-bold text-on-surface">
                Зерде AI
              </strong>
              <span className="rounded-full bg-secondary-container px-2 py-0.5 text-[11px] font-semibold text-on-secondary-container">
                Оптика · 2025
              </span>
            </div>
            <p className="truncate text-[12px] text-on-surface-variant">
              {pageContext.pageTitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setChatSplit(!chatSplit)}
            title={chatSplit ? "Қалқымалы терезе" : "Бүйірлік панель"}
            className="hidden rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-variant hover:text-primary sm:inline-flex"
          >
            {chatSplit ? (
              <PanelRightClose className="h-4 w-4" />
            ) : (
              <PanelRightOpen className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={clearChat}
            title="Тарихты тазарту"
            className="rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-error-container hover:text-error"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setChatOpen(false)}
            title="Жабу"
            className="inline-flex items-center gap-1 rounded-lg border border-outline-variant bg-surface px-2.5 py-1.5 text-[12px] font-semibold text-on-surface hover:bg-surface-variant sm:border-0 sm:p-2"
          >
            <span className="sm:hidden">{lang === "ru" ? "Закрыть" : "Жабу"}</span>
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto bg-background p-4 text-[13px] leading-relaxed"
      >
        {chatMessages.length === 0 ? (
          <div className="rounded-xl border border-outline-variant bg-surface p-4 text-on-surface">
            <p className="mb-1.5 text-[14px] font-semibold text-on-primary-container">
              {lang === "ru"
                ? "Здравствуйте! Я «Зерде AI» — помощник по учебнику «Оптика»."
                : "Сәлем! Мен «Зерде AI» — «Оптика» оқулығы бойынша көмекшімін."}
            </p>
            <p className="mb-3 text-[12px] text-on-surface-variant">
              {lang === "ru"
                ? "Объясню формулы с авторскими обозначениями, помогу решить задачу пошагово и разобрать лабораторную."
                : "Формулаларды авторлық белгілеулермен түсіндіремін, есептерді қадамдап шығаруға және зертхананы талдауға көмектесемін."}
            </p>
            <div className="flex flex-col gap-2">
              {quickPrompts.map((qp, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => sendAiMessage(qp)}
                  className="rounded-lg border border-outline-variant bg-background px-3 py-2 text-left text-[12px] font-medium text-on-surface transition-colors hover:border-primary hover:bg-primary-container/40"
                >
                  → {qp}
                </button>
              ))}
            </div>
          </div>
        ) : (
          chatMessages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[90%] overflow-x-auto rounded-xl px-3.5 py-2.5 text-[13px] ${
                  m.role === "user"
                    ? "bg-primary font-medium text-on-primary"
                    : "border border-outline-variant bg-surface text-on-surface"
                }`}
              >
                <MathText text={m.text} />
              </div>
            </div>
          ))
        )}

        {chatLoading && (
          <div className="flex justify-start">
            <div className="rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-[12px] text-primary">
              {lang === "ru"
                ? "Готовлю ответ по учебнику..."
                : "Оқулық бойынша жауап дайындалуда..."}
            </div>
          </div>
        )}
      </div>

      {/* Input form */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-outline-variant bg-surface p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:rounded-b-2xl sm:pb-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            lang === "ru"
              ? "Задайте вопрос (рус / каз)..."
              : "Сұрағыңызды жазыңыз (қаз / рус)..."
          }
          disabled={chatLoading}
          className="flex-1 rounded-lg border border-outline-variant bg-background px-3 py-2 text-[14px] text-on-surface placeholder-on-surface-variant focus:border-primary focus:bg-surface focus:outline-none sm:text-[13px]"
        />
        <button
          type="submit"
          disabled={chatLoading || !input.trim()}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary text-on-primary transition-opacity hover:opacity-90 disabled:opacity-40 sm:h-9 sm:w-9"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </aside>
  );
}
