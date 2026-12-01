export type CustomQuestionType = "single" | "multiple" | "numeric" | "match";

export interface CustomMatchPair {
  left: string;
  right: string;
}

export interface CustomQuestion {
  id: string;
  type: CustomQuestionType;
  question: string;
  options?: string[];
  correct?: number;
  correctIndices?: number[];
  correctValue?: number;
  tolerancePercent?: number;
  unit?: string;
  pairs?: CustomMatchPair[];
  explanation?: string;
  points?: number;
}

export interface CustomTest {
  id: string;
  title: string;
  description: string;
  author: string;
  moduleTag: "mod-1" | "mod-2" | "mod-3" | "custom";
  passPercent: number;
  timeLimitMin: number; // 0 = unlimited
  shuffleQuestions: boolean;
  showExplanations: boolean;
  questions: CustomQuestion[];
  createdAt: number;
  updatedAt: number;
}

export interface CustomTestAttempt {
  id: string;
  testId: string;
  testTitle: string;
  studentName: string;
  studentGroup: string;
  scorePct: number;
  correctCount: number;
  totalCount: number;
  earnedPoints: number;
  totalPoints: number;
  passed: boolean;
  completedAt: number;
}

export function generateId(prefix = "id"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createEmptyQuestion(type: CustomQuestionType = "single"): CustomQuestion {
  const base = {
    id: generateId("q"),
    type,
    question: "",
    explanation: "",
    points: 1,
  };
  if (type === "single") {
    return {
      ...base,
      options: ["", "", "", ""],
      correct: 0,
    };
  }
  if (type === "multiple") {
    return {
      ...base,
      options: ["", "", "", ""],
      correctIndices: [0],
    };
  }
  if (type === "numeric") {
    return {
      ...base,
      correctValue: 0,
      tolerancePercent: 2,
      unit: "",
    };
  }
  return {
    ...base,
    pairs: [
      { left: "", right: "" },
      { left: "", right: "" },
      { left: "", right: "" },
    ],
  };
}

export function createEmptyTest(author = ""): CustomTest {
  const now = Date.now();
  return {
    id: generateId("test"),
    title: "",
    description: "",
    author,
    moduleTag: "custom",
    passPercent: 70,
    timeLimitMin: 20,
    shuffleQuestions: false,
    showExplanations: true,
    questions: [createEmptyQuestion("single")],
    createdAt: now,
    updatedAt: now,
  };
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Compactly encodes a CustomTest into a URL-safe token so a teacher can share
 * the test directly with students on any device via a link without a backend DB.
 */
export async function encodeTestToToken(test: CustomTest): Promise<string> {
  const payload = {
    v: 1,
    id: test.id,
    t: test.title,
    d: test.description,
    a: test.author,
    m: test.moduleTag,
    p: test.passPercent,
    l: test.timeLimitMin,
    s: test.shuffleQuestions ? 1 : 0,
    e: test.showExplanations ? 1 : 0,
    q: test.questions.map((q) => {
      const item: Record<string, unknown> = {
        i: q.id,
        y: q.type,
        q: q.question,
        pt: q.points ?? 1,
      };
      if (q.explanation) item.ex = q.explanation;
      if (q.type === "single") {
        item.o = q.options || [];
        item.c = q.correct ?? 0;
      } else if (q.type === "multiple") {
        item.o = q.options || [];
        item.ci = q.correctIndices || [];
      } else if (q.type === "numeric") {
        item.cv = q.correctValue ?? 0;
        item.tp = q.tolerancePercent ?? 2;
        if (q.unit) item.u = q.unit;
      } else if (q.type === "match") {
        item.pr = (q.pairs || []).map((pr) => [pr.left, pr.right]);
      }
      return item;
    }),
  };

  const json = JSON.stringify(payload);
  const rawBytes = new TextEncoder().encode(json);

  if (typeof CompressionStream !== "undefined") {
    try {
      const cs = new CompressionStream("deflate-raw");
      const writer = cs.writable.getWriter();
      writer.write(rawBytes);
      writer.close();
      const compressedBuffer = await new Response(cs.readable).arrayBuffer();
      return "z." + bytesToBase64Url(new Uint8Array(compressedBuffer));
    } catch {
      // fall through to uncompressed base64url
    }
  }

  return "b." + bytesToBase64Url(rawBytes);
}

export async function decodeTestFromToken(token: string): Promise<CustomTest | null> {
  try {
    const clean = token.trim();
    if (!clean) return null;

    let json = "";
    if (clean.startsWith("z.")) {
      if (typeof DecompressionStream === "undefined") return null;
      const compressed = base64UrlToBytes(clean.slice(2));
      const ds = new DecompressionStream("deflate-raw");
      const writer = ds.writable.getWriter();
      writer.write(compressed as BufferSource);
      writer.close();
      const decompressedBuffer = await new Response(ds.readable).arrayBuffer();
      json = new TextDecoder().decode(decompressedBuffer);
    } else if (clean.startsWith("b.")) {
      const raw = base64UrlToBytes(clean.slice(2));
      json = new TextDecoder().decode(raw);
    } else {
      const raw = base64UrlToBytes(clean);
      json = new TextDecoder().decode(raw);
    }

    const p = JSON.parse(json);
    if (!p || !Array.isArray(p.q)) return null;

    const now = Date.now();
    const questions: CustomQuestion[] = p.q.map((item: Record<string, unknown>, idx: number) => {
      const type = (item.y as CustomQuestionType) || "single";
      const base: CustomQuestion = {
        id: String(item.i || `q-${idx + 1}`),
        type,
        question: String(item.q || ""),
        explanation: item.ex ? String(item.ex) : "",
        points: typeof item.pt === "number" ? item.pt : 1,
      };
      if (type === "single") {
        base.options = Array.isArray(item.o) ? item.o.map(String) : [];
        base.correct = typeof item.c === "number" ? item.c : 0;
      } else if (type === "multiple") {
        base.options = Array.isArray(item.o) ? item.o.map(String) : [];
        base.correctIndices = Array.isArray(item.ci) ? item.ci.map(Number) : [];
      } else if (type === "numeric") {
        base.correctValue = typeof item.cv === "number" ? item.cv : 0;
        base.tolerancePercent = typeof item.tp === "number" ? item.tp : 2;
        base.unit = item.u ? String(item.u) : "";
      } else if (type === "match") {
        base.pairs = Array.isArray(item.pr)
          ? item.pr.map((pair: unknown) => {
              const arr = Array.isArray(pair) ? pair : ["", ""];
              return { left: String(arr[0] || ""), right: String(arr[1] || "") };
            })
          : [];
      }
      return base;
    });

    return {
      id: String(p.id || generateId("shared")),
      title: String(p.t || "Тест"),
      description: String(p.d || ""),
      author: String(p.a || ""),
      moduleTag: (["mod-1", "mod-2", "mod-3", "custom"].includes(p.m)
        ? p.m
        : "custom") as CustomTest["moduleTag"],
      passPercent: typeof p.p === "number" ? p.p : 70,
      timeLimitMin: typeof p.l === "number" ? p.l : 0,
      shuffleQuestions: Boolean(p.s),
      showExplanations: p.e !== 0,
      questions,
      createdAt: now,
      updatedAt: now,
    };
  } catch {
    return null;
  }
}

export function validateCustomTest(
  test: CustomTest,
  lang: "kk" | "ru"
): string | null {
  if (!test.title.trim()) {
    return lang === "ru"
      ? "Введите название теста."
      : "Тесттің атауын енгізіңіз.";
  }
  if (!test.questions.length) {
    return lang === "ru"
      ? "Добавьте хотя бы один вопрос."
      : "Кемінде бір сұрақ қосыңыз.";
  }

  for (let i = 0; i < test.questions.length; i++) {
    const q = test.questions[i];
    const num = i + 1;
    if (!q.question.trim()) {
      return lang === "ru"
        ? `Вопрос №${num}: введите текст вопроса.`
        : `№${num} сұрақ: сұрақ мәтінін жазыңыз.`;
    }
    if (q.type === "single" || q.type === "multiple") {
      const opts = (q.options || []).map((o) => o.trim()).filter(Boolean);
      if (opts.length < 2) {
        return lang === "ru"
          ? `Вопрос №${num}: заполните минимум 2 варианта ответа.`
          : `№${num} сұрақ: кемінде 2 жауап нұсқасын толтырыңыз.`;
      }
      if (q.type === "single") {
        const idx = q.correct ?? 0;
        if (!q.options?.[idx]?.trim()) {
          return lang === "ru"
            ? `Вопрос №${num}: отмеченный правильный вариант пуст.`
            : `№${num} сұрақ: дұрыс деп белгіленген нұсқа бос болмауы керек.`;
        }
      } else {
        const validCorrect = (q.correctIndices || []).filter((idx) =>
          Boolean(q.options?.[idx]?.trim())
        );
        if (validCorrect.length === 0) {
          return lang === "ru"
            ? `Вопрос №${num}: отметьте хотя бы один правильный ответ.`
            : `№${num} сұрақ: кемінде бір дұрыс жауапты белгілеңіз.`;
        }
      }
    } else if (q.type === "numeric") {
      if (q.correctValue === undefined || !Number.isFinite(q.correctValue)) {
        return lang === "ru"
          ? `Вопрос №${num}: укажите корректное числовое значение ответа.`
          : `№${num} сұрақ: дұрыс сандық жауапты енгізіңіз.`;
      }
    } else if (q.type === "match") {
      const pairs = (q.pairs || []).filter(
        (p) => p.left.trim() && p.right.trim()
      );
      if (pairs.length < 2) {
        return lang === "ru"
          ? `Вопрос №${num}: заполните минимум 2 пары для соответствия.`
          : `№${num} сұрақ: сәйкестендіру үшін кемінде 2 жұпты толтырыңыз.`;
      }
    }
  }

  return null;
}

export function sanitizeTestForSave(test: CustomTest): CustomTest {
  const now = Date.now();
  return {
    ...test,
    title: test.title.trim(),
    description: test.description.trim(),
    author: test.author.trim(),
    updatedAt: now,
    questions: test.questions.map((q) => {
      if (q.type === "single") {
        const rawOpts = q.options || [];
        const keptIndices: number[] = [];
        const cleanOpts: string[] = [];
        rawOpts.forEach((opt, idx) => {
          if (opt.trim()) {
            keptIndices.push(idx);
            cleanOpts.push(opt.trim());
          }
        });
        const newCorrect = Math.max(0, keptIndices.indexOf(q.correct ?? 0));
        return {
          ...q,
          question: q.question.trim(),
          explanation: q.explanation?.trim() || "",
          options: cleanOpts,
          correct: newCorrect,
        };
      }
      if (q.type === "multiple") {
        const rawOpts = q.options || [];
        const cleanOpts: string[] = [];
        const oldToNew = new Map<number, number>();
        rawOpts.forEach((opt, idx) => {
          if (opt.trim()) {
            oldToNew.set(idx, cleanOpts.length);
            cleanOpts.push(opt.trim());
          }
        });
        const cleanCorrect = (q.correctIndices || [])
          .map((idx) => oldToNew.get(idx))
          .filter((v): v is number => v !== undefined);
        return {
          ...q,
          question: q.question.trim(),
          explanation: q.explanation?.trim() || "",
          options: cleanOpts,
          correctIndices: cleanCorrect.length ? cleanCorrect : [0],
        };
      }
      if (q.type === "match") {
        return {
          ...q,
          question: q.question.trim(),
          explanation: q.explanation?.trim() || "",
          pairs: (q.pairs || [])
            .filter((p) => p.left.trim() && p.right.trim())
            .map((p) => ({ left: p.left.trim(), right: p.right.trim() })),
        };
      }
      return {
        ...q,
        question: q.question.trim(),
        explanation: q.explanation?.trim() || "",
        unit: q.unit?.trim() || "",
      };
    }),
  };
}
