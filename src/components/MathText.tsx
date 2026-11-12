"use client";

import React from "react";
import katex from "katex";

export function renderLatex(latex: string, displayMode = false): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: true,
    });
  } catch {
    return latex;
  }
}

export function MathFormula({
  latex,
  displayMode = false,
  className = "",
}: {
  latex: string;
  displayMode?: boolean;
  className?: string;
}) {
  const html = React.useMemo(
    () => renderLatex(latex, displayMode),
    [latex, displayMode]
  );
  return (
    <span
      className={`inline-block max-w-full overflow-x-auto align-middle ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Renders text that may contain $$...$$ (display math) and $...$ (inline math).
 */
export function MathText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const parts = React.useMemo(() => {
    if (!text) return [];
    const tokens: { type: "text" | "inline" | "block"; content: string }[] = [];
    const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
    let lastIdx = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIdx) {
        tokens.push({
          type: "text",
          content: text.slice(lastIdx, match.index),
        });
      }
      if (match[1] !== undefined) {
        tokens.push({ type: "block", content: match[1] });
      } else if (match[2] !== undefined) {
        tokens.push({ type: "inline", content: match[2] });
      }
      lastIdx = regex.lastIndex;
    }
    if (lastIdx < text.length) {
      tokens.push({ type: "text", content: text.slice(lastIdx) });
    }
    return tokens;
  }, [text]);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.type === "block") {
          return (
            <span
              key={idx}
              className="my-2 block overflow-x-auto"
              dangerouslySetInnerHTML={{
                __html: renderLatex(part.content, true),
              }}
            />
          );
        }
        if (part.type === "inline") {
          return (
            <span
              key={idx}
              className="mx-0.5 inline-block align-middle"
              dangerouslySetInnerHTML={{
                __html: renderLatex(part.content, false),
              }}
            />
          );
        }
        return (
          <React.Fragment key={idx}>
            {part.content.split("\n").map((line, lIdx, arr) => (
              <React.Fragment key={lIdx}>
                {line}
                {lIdx < arr.length - 1 && <br />}
              </React.Fragment>
            ))}
          </React.Fragment>
        );
      })}
    </span>
  );
}
