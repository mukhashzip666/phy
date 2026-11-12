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
  MessageSquare,
} from "lucide-react";

export function AiTutorWidget() {
  const {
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

  const quickPrompts = [
    "Осы тақырыптың негізгі формулаларын түсіндір",
    "Тәжірибеде параметрлерді өзгерткенде нәтиже қалай өзгереді?",
    "Осы параграф бойынша есеп шығаруға қадамдық көмек бер",
  ];

  if (!chatOpen) {
    return (
      <button
        type="button"
        onClick={() => setChatOpen(true)}
        className="no-print fixed right-4 bottom-20 z-40 hidden items-center gap-2.5 rounded-2xl bg-gradient-to-r from-sky-600 to-blue-600 px-4 py-3 text-sm font-bold text-white shadow-xl shadow-sky-600/25 transition hover:scale-105 md:bottom-5 md:flex"
      >
        <Sparkles className="h-5 w-5" />
        <span>Зерде AI</span>
        <MessageSquare className="h-4 w-4 opacity-90" />
      </button>
    );
  }

  const containerClasses = chatSplit
    ? "fixed inset-0 z-50 flex flex-col bg-white shadow-2xl sm:inset-auto sm:top-[61px] sm:right-0 sm:bottom-0 sm:w-full sm:max-w-md sm:border-l sm:border-slate-200"
    : "fixed inset-0 z-50 flex h-[100dvh] w-full flex-col bg-white shadow-2xl sm:inset-auto sm:right-4 sm:bottom-4 sm:h-[540px] sm:max-h-[82vh] sm:w-[410px] sm:rounded-2xl sm:border sm:border-slate-200";

  return (
    <aside className={containerClasses}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/90 px-4 py-3 sm:rounded-t-2xl">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky-100 text-sky-600 ring-1 ring-sky-200">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <strong className="text-sm font-bold text-slate-900">
                Зерде AI
              </strong>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                Оптика · Оқулық базасы
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-500">
              Контекст: {pageContext.pageTitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setChatSplit(!chatSplit)}
            title={
              chatSplit
                ? "Қалқымалы терезе / Плавающее окно"
                : "Бүйірлік панель / Боковая панель (Split-screen)"
            }
            className="hidden rounded-lg p-2 text-slate-500 transition hover:bg-slate-200/70 hover:text-sky-600 sm:inline-flex"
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
            title="Тарихты тазарту / Очистить чат"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-200/70 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setChatOpen(false)}
            title="Жабу / Закрыть"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-100 sm:border-0 sm:bg-transparent sm:p-2 sm:shadow-none"
          >
            <span className="sm:hidden">Жабу</span>
            <X className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto p-4 text-xs leading-relaxed sm:text-xs"
      >
        {chatMessages.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-700">
            <p className="mb-2 text-sm font-semibold text-sky-700">
              Сәлем! Мен «Зерде AI» — «Оптика» оқулығы бойынша зияткерлік көмекшімін.
            </p>
            <p className="mb-3 text-xs text-slate-600">
              Формулаларды авторлық белгілеулермен ($n_{21}, \alpha_0, \Gamma, \Phi, r_k$) түсіндіремін, есептерді қадамдап шығаруға және зертханалық жұмысты талдауға көмектесемін.
            </p>
            <div className="flex flex-col gap-2">
              {quickPrompts.map((qp, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => sendAiMessage(qp)}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 transition hover:border-sky-400 hover:bg-sky-50/50 active:scale-[0.99]"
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
              className={`flex ${
                m.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[92%] overflow-x-auto rounded-2xl px-3.5 py-2.5 text-xs sm:text-xs ${
                  m.role === "user"
                    ? "rounded-br-sm bg-sky-600 font-medium text-white"
                    : "rounded-bl-sm border border-slate-200 bg-slate-50 text-slate-800"
                }`}
              >
                <MathText text={m.text} />
              </div>
            </div>
          ))
        )}

        {chatLoading && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sky-700 italic">
              Оқулық бойынша жауап дайындалуда...
            </div>
          </div>
        )}
      </div>

      {/* Input form */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-slate-200 bg-slate-50/90 p-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:rounded-b-2xl sm:pb-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Сұрағыңызды жазыңыз (қаз / рус)..."
          disabled={chatLoading}
          className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:outline-none sm:py-2 sm:text-xs"
        />
        <button
          type="submit"
          disabled={chatLoading || !input.trim()}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-600 text-white transition hover:bg-sky-500 disabled:opacity-40 sm:h-9 sm:w-9"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </aside>
  );
}
