import { NextRequest, NextResponse } from "next/server";
import bookContent from "@/data/bookContent.json";

interface SectionBlock {
  type: string;
  text?: string;
  latex?: string;
  number?: string;
}

interface BookSection {
  id: string;
  moduleId: string;
  title: string;
  blocks: SectionBlock[];
  formulas: { number: string; latex: string; context: string }[];
}

const TOPIC_KEYWORDS: { sectionId: string; keywords: string[] }[] = [
  {
    sectionId: "1.1",
    keywords: ["электромагнит", "максвелл", "толқын жылдамдығы", "электромагнитная теория"],
  },
  {
    sectionId: "1.2",
    keywords: ["жарық көздері", "гюйгенс принципі", "источники света", "нүктелік жарық"],
  },
  {
    sectionId: "1.3",
    keywords: ["снелл", "сыну", "шағылу", "преломлен", "отражен", "толық ішкі", "полное внутреннее", "шекті бұрыш", "предельный угол", "световод", "талшық"],
  },
  {
    sectionId: "1.4",
    keywords: ["айна", "зеркал", "сфералық айна", "ойыс", "дөңес", "вогнут", "выпукл"],
  },
  {
    sectionId: "1.5",
    keywords: ["линза", "жұқа линза", "тонкая линза", "фокус", "оптикалық күш", "диоптрия", "оптическая сила", "үлкейту", "увеличение"],
  },
  {
    sectionId: "1.6",
    keywords: ["аберрация", "көз", "глаз", "миопия", "гиперметропия", "көзілдірік", "очки", "аккомодация", "близорукость", "дальнозоркость", "тор қабықша", "сетчатка"],
  },
  {
    sectionId: "1.7",
    keywords: ["фотометрия", "жарық ағыны", "освещенность", "жарықталыну", "люмен", "люкс", "кандела", "световой поток", "яркость", "жарқырау", "ламберт"],
  },
  {
    sectionId: "2.1",
    keywords: ["интерференция", "когерент", "жол айырымы", "фазалар айырымы", "разность хода", "юнг", "екі саңылау"],
  },
  {
    sectionId: "2.2",
    keywords: ["жазық параллель", "жұқа пластина", "тонкая пленка", "сына", "клин", "просветление"],
  },
  {
    sectionId: "2.3",
    keywords: ["ньютон сақина", "кольца ньютона"],
  },
  {
    sectionId: "2.4",
    keywords: ["дифракция", "гюйгенс-френель", "френель зона", "зоны френеля"],
  },
  {
    sectionId: "2.5",
    keywords: ["фраунгофер", "параллель сәуле", "бір саңылау", "одна щель"],
  },
  {
    sectionId: "2.6",
    keywords: ["дифракциялық тор", "дифракционная решетка", "тор периоды", "период решетки", "вульф", "брэгг", "рентген"],
  },
  {
    sectionId: "2.7",
    keywords: ["дисперсия", "призма", "спектр", "қалыпты дисперсия", "нормальды", "аномаль", "топтық жылдамдық", "фазалық жылдамдық"],
  },
  {
    sectionId: "2.8",
    keywords: ["поляризация", "малюс", "брюстер", "николь", "анизотроп", "қосарланып сыну", "двойное лучепреломление", "анализатор", "поляризатор"],
  },
  {
    sectionId: "3.1",
    keywords: ["жылулық сәулелену", "тепловое излучение", "кирхгофф", "стефан", "больцман", "вин", "планк", "абсолют қара", "абсолютно черное", "рэлей", "джинс"],
  },
  {
    sectionId: "3.2",
    keywords: ["фотоэффект", "фотоэлектрлік", "эйнштейн", "столетов", "қызыл шекара", "красная граница", "тежеуші кернеу", "задерживающее напряжение", "шығу жұмысы", "работа выхода"],
  },
  {
    sectionId: "3.3",
    keywords: ["кванттық табиғат", "квант", "фотон энергиясы"],
  },
  {
    sectionId: "3.4",
    keywords: ["комптон", "фотон импульсі", "импульс фотона", "масса фотона", "жарық қысымы", "давление света", "лебедев"],
  },
  {
    sectionId: "3.5",
    keywords: ["корпускула", "толқындық дуализм", "де бройль", "дуализм"],
  },
];

function getAllSections(): BookSection[] {
  const allSections: BookSection[] = [];
  for (const mod of bookContent.modules) {
    for (const sec of mod.sections as BookSection[]) {
      allSections.push(sec);
    }
  }
  return allSections;
}

function findBestSections(query: string, activeSectionId?: string): { sec: BookSection; fullText: string }[] {
  const allSections = getAllSections();
  const qLower = query.toLowerCase();

  const stopWords = new Set([
    "осы", "бұл", "мен", "және", "үшін", "бойынша", "негізгі", "туралы",
    "қалай", "қандай", "неше", "деген", "дегеніміз", "заңы", "формула",
    "формуласын", "формулаларын", "түсіндір", "түсіндіріп", "берші", "бер",
    "тақырыптың", "параграф", "есеп", "шығаруға", "қадамдық", "көмек",
    "тәжірибеде", "параметрлерді", "өзгерткенде", "нәтиже", "өзгереді",
    "это", "как", "что", "такое", "закон", "формулу", "объясни", "помоги",
  ]);

  const words = qLower
    .replace(/[^\p{L}\p{N}\s.]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w));

  const scored = allSections.map((sec) => {
    const fullText = sec.blocks
      .map((b) => b.text || b.latex || "")
      .join("\n");
    const lower = (sec.title + " " + fullText).toLowerCase();

    let score = sec.id === activeSectionId ? 25 : 0;

    // Topic keyword boost
    const topic = TOPIC_KEYWORDS.find((t) => t.sectionId === sec.id);
    if (topic) {
      for (const kw of topic.keywords) {
        if (qLower.includes(kw)) {
          score += 40;
        }
      }
    }

    // Direct section ID mention (e.g. "1.2", "2.5")
    if (qLower.includes(sec.id)) {
      score += 35;
    }

    for (const w of words) {
      if (sec.title.toLowerCase().includes(w)) score += 12;
      if (lower.includes(w)) score += 4;
    }

    return { sec, fullText, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 2);
}

function cleanSentences(text: string, maxChars = 650): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxChars) return cleaned;
  const sliced = cleaned.slice(0, maxChars);
  const lastPeriod = Math.max(
    sliced.lastIndexOf(". "),
    sliced.lastIndexOf("."),
    sliced.lastIndexOf("!"),
    sliced.lastIndexOf("?")
  );
  return lastPeriod > 150 ? sliced.slice(0, lastPeriod + 1) : sliced + "...";
}

function buildSmartTextbookReply(
  message: string,
  topMatches: { sec: BookSection; fullText: string }[],
  pageContext?: { pageTitle?: string; sectionId?: string; labId?: number; summary?: string }
): string {
  const isRu = /[а-яё]/i.test(message) && !/[әіңғүұқөһ]/i.test(message);
  const primary = topMatches[0]?.sec;
  const primaryText = topMatches[0]?.fullText || "";

  if (!primary) {
    return isRu
      ? "Я — интеллектуальный помощник «Зерде AI» по учебнику «Оптика» (2025). Задайте вопрос по геометрической, волновой или квантовой оптике!"
      : "Мен «Оптика» (2025) оқулығы бойынша «Зерде AI» зияткерлік көмекшісімін. Геометриялық, толқындық немесе кванттық оптика бойынша сұрағыңызды қойыңыз!";
  }

  const formulasList = primary.formulas
    .slice(0, 5)
    .map((f) => `- Формула (${f.number || "*"}): $$${f.latex}$$`)
    .join("\n");

  const theorySnippet = cleanSentences(primaryText, 620);

  if (isRu) {
    return [
      `📘 **Раздел учебника:** ${primary.title}`,
      pageContext?.summary ? `🔬 **Текущие параметры / контекст:** ${pageContext.summary}` : "",
      formulasList ? `\n📐 **Основные формулы параграфа:**\n${formulasList}` : "",
      `\n📖 **Пояснение по учебнику «Оптика»:**\n${theorySnippet}`,
      `\n💡 **Рекомендация для расчёта и проверки:**\n1. Переведите все исходные величины в систему СИ (длину волны $\\lambda$ — в метры, фокусное расстояние $F$ и расстояния $d, f$ — в метры).\n2. Подставьте значения в формулу выше и проверьте размерность результата.`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  return [
    `📘 **Оқулық тақырыбы:** ${primary.title}`,
    pageContext?.summary ? `🔬 **Ағымдағы контекст / прибор көрсеткіші:** ${pageContext.summary}` : "",
    formulasList ? `\n📐 **Негізгі авторлық формулалар:**\n${formulasList}` : "",
    `\n📖 **Теориялық түсіндірме:**\n${theorySnippet}`,
    `\n💡 **Қадамдық нұсқаулық:**\n1. Берілген шамаларды ХБЖ-ге (СИ жүйесіне: мысалы, $\\lambda$ толқын ұзындығын метрге $1\\text{ нм} = 10^{-9}\\text{ м}$, арақашықтықтарды метрге) айналдырыңыз.\n2. Жоғарыдағы формулаға сан мәндерін қойып, ізделінді шаманы есептеңіз.`,
  ]
    .filter(Boolean)
    .join("\n");
}

let invalidApiKeyCache: string | null = null;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message: string = body?.message || "";
    const history: { role: string; text: string }[] = body?.history || [];
    const pageContext: {
      pageTitle?: string;
      sectionId?: string;
      labId?: number;
      summary?: string;
    } = body?.pageContext || {};

    if (!message.trim()) {
      return NextResponse.json({ error: "Бос хабарлама" }, { status: 400 });
    }

    const topMatches = findBestSections(message, pageContext.sectionId);
    const ragContext = topMatches
      .map(({ sec, fullText }) => {
        const formulasStr = sec.formulas
          .slice(0, 8)
          .map((f) => `(${f.number || "*"}) $${f.latex}$`)
          .join("; ");
        return `[${sec.title}]\nНегізгі формулалар: ${formulasStr || "жоқ"}\nМәтін үзіндісі:\n${fullText.slice(0, 1800)}`;
      })
      .join("\n\n---\n\n");

    const systemPrompt = [
      "Сен «Оптика» интерактивті оқу платформасының «Зерде AI» зияткерлік көмекшісісің (авторлары: Б.К. Калиев, М.К. Аманбаева, Ә.Х. Сарыбаева, Ұ.Ә. Әбітаева, Қызылорда, 2025).",
      "Ережелер:",
      "1. Жауапты тек төмендегі оқулық мәтіні мен авторлық формула белгілеулеріне сүйеніп бер.",
      "2. Барлық математикалық және физикалық формулаларды KaTeX форматында ($...$ немесе $$...$$) жаз.",
      "3. Репетитор режимі: егер студент есеп немесе бақылау сұрағын сұраса, қадамдап бағыттап түсіндір немесе студенттің жауабын тексеріп толықтыр.",
      "4. Студент қазақша жазса — қазақ тілінде, орысша жазса — орыс тілінде жауап бер (әдепкі тіл — қазақ тілі).",
      "",
      `Ағымдағы бет: ${pageContext.pageTitle || "Басты бет"}`,
      pageContext.summary ? `Параметрлер / Қосымша контекст: ${pageContext.summary}` : "",
      "",
      "Оқулықтан табылған дереккөз (RAG):",
      ragContext,
    ]
      .filter(Boolean)
      .join("\n");

    const apiKey =
      process.env.GEMINI_API_KEY ||
      process.env.NEXT_PUBLIC_GEMINI_API_KEY ||
      process.env.VITE_GEMINI_API_KEY ||
      "";

    if (apiKey && apiKey !== invalidApiKeyCache) {
      const model = "gemini-2.5-flash";
      const contents = [
        ...history.slice(-8).map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.text }],
        })),
        { role: "user", parts: [{ text: message }] },
      ];

      const payload = JSON.stringify({
        systemInstruction: { role: "system", parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 800 },
      });

      const vertexUrl = `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const studioUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const endpoints = apiKey.startsWith("AQ.")
        ? [vertexUrl]
        : [studioUrl];

      for (const url of endpoints) {
        try {
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: payload,
            signal: AbortSignal.timeout(2500),
          });
          if (res.ok) {
            const data = await res.json();
            const text = data?.candidates?.[0]?.content?.parts
              ?.map((p: { text?: string }) => p.text || "")
              .join("")
              .trim();
            if (text) {
              return NextResponse.json({ reply: text, mode: "gemini" });
            }
          } else if (res.status === 400 || res.status === 403) {
            invalidApiKeyCache = apiKey;
          }
        } catch {
          // try next endpoint or fallback
        }
      }
    }

    return NextResponse.json({
      reply: buildSmartTextbookReply(message, topMatches, pageContext),
      mode: "rag-local",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
