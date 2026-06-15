"use client";

import { memo, useMemo } from "react";
import hljs from "highlight.js/lib/core";
import javascript from "highlight.js/lib/languages/javascript";
import typescript from "highlight.js/lib/languages/typescript";
import python from "highlight.js/lib/languages/python";
import java from "highlight.js/lib/languages/java";
import cpp from "highlight.js/lib/languages/cpp";
import csharp from "highlight.js/lib/languages/csharp";
import go from "highlight.js/lib/languages/go";
import rust from "highlight.js/lib/languages/rust";
import ruby from "highlight.js/lib/languages/ruby";
import php from "highlight.js/lib/languages/php";
import swift from "highlight.js/lib/languages/swift";
import kotlin from "highlight.js/lib/languages/kotlin";
import sql from "highlight.js/lib/languages/sql";
import xml from "highlight.js/lib/languages/xml";
import css from "highlight.js/lib/languages/css";
import bash from "highlight.js/lib/languages/bash";

let registered = false;
function register() {
  if (registered) return;
  registered = true;
  const langs: Record<string, Parameters<typeof hljs.registerLanguage>[1]> = {
    javascript,
    typescript,
    python,
    java,
    cpp,
    csharp,
    go,
    rust,
    ruby,
    php,
    swift,
    kotlin,
    sql,
    xml,
    css,
    bash,
  };
  for (const [name, lang] of Object.entries(langs)) {
    hljs.registerLanguage(name, lang);
  }
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlight(code: string, language: string): string {
  register();
  let html: string;
  try {
    if (language && language !== "plaintext" && hljs.getLanguage(language)) {
      html = hljs.highlight(code, { language, ignoreIllegals: true }).value;
    } else if (language === "plaintext") {
      html = escapeHtml(code);
    } else {
      html = hljs.highlightAuto(code).value;
    }
  } catch {
    html = escapeHtml(code);
  }
  // Render fill-in-the-blank placeholders as a styled slot.
  return html.replace(/_{3,}/g, '<span class="blank-slot">＿＿＿</span>');
}

function CodeBlock({
  code,
  language,
  label,
}: {
  code: string;
  language: string;
  label?: string;
}) {
  const html = useMemo(() => highlight(code, language), [code, language]);

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0a16]/90 shadow-xl">
      <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-2">
        <span className="h-3 w-3 rounded-full bg-rose/80" />
        <span className="h-3 w-3 rounded-full bg-amber/80" />
        <span className="h-3 w-3 rounded-full bg-emerald/80" />
        {label && (
          <span className="ml-auto font-mono text-xs uppercase tracking-widest text-muted">
            {label}
          </span>
        )}
      </div>
      <pre className="no-scrollbar overflow-x-auto px-4 py-4">
        <code
          className="code-block block"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </pre>
    </div>
  );
}

export default memo(CodeBlock);
