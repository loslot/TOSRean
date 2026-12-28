"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Tabs } from "@/components/ui/states";
import { card, muted, page, secondaryButton, title } from "@/components/ui/styles";
import { AiPanel } from "@/features/ai-tutor";
import { clearCode, loadCode, saveCode } from "../api";
import { EXAMPLES, LANGUAGES } from "../schemas";
import type { CodeLanguage } from "../types";
import { CodeRunner } from "./code-runner";

export function PlaygroundPage() {
  const t = useTranslations("playground");
  const [language, setLanguage] = useState<CodeLanguage>("javascript");
  const [codes, setCodes] = useState(EXAMPLES);
  const [error, setError] = useState<string>();
  const code = codes[language];

  // The saved code is only known in the browser, so it replaces the examples after the first render.
  useEffect(() => {
    const load = () =>
      setCodes({
        javascript: loadCode("javascript") ?? EXAMPLES.javascript,
        python: loadCode("python") ?? EXAMPLES.python,
        html: loadCode("html") ?? EXAMPLES.html,
      });
    load();
  }, []);

  function change(value: string) {
    setCodes((old) => ({ ...old, [language]: value }));
    saveCode(language, value);
  }

  return (
    <main className={page}>
      <div className="space-y-1">
        <h1 className={title}>{t("title")}</h1>
        <p className={muted}>{t("help")}</p>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className={`${card} space-y-4`}>
          <Tabs
            label={t("language")}
            value={language}
            options={LANGUAGES}
            onChange={(value) => {
              setLanguage(value);
              setError(undefined);
            }}
          />
          <CodeRunner
            key={language}
            language={language}
            code={code}
            onChange={change}
            onResult={(result) => setError(result.error ?? undefined)}
          >
            <button
              type="button"
              className={secondaryButton}
              onClick={() => {
                clearCode(language);
                setCodes((old) => ({ ...old, [language]: EXAMPLES[language] }));
              }}
            >
              {t("reset")}
            </button>
          </CodeRunner>
        </div>
        <AiPanel language={language} code={code} error={error} onUseCode={change} />
      </div>
    </main>
  );
}
