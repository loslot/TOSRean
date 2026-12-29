"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { muted, primaryButton, secondaryButton } from "@/components/ui/styles";
import { useIsBrowser } from "@/lib/hooks";
import { useRunError, useRunner } from "../hooks/use-playground";
import type { CodeLanguage, CodeTest, RunResult } from "../types";
import { CodeOutput } from "./code-output";
import { HtmlPreview } from "./html-preview";
import { TestResults } from "./test-results";

// CodeMirror is large and works only in the browser.
const CodeEditor = dynamic(() => import("./code-editor").then((module) => module.CodeEditor), {
  ssr: false,
  loading: () => <div className="h-80 rounded-md border border-line bg-surface" />,
});

type Props = {
  language: CodeLanguage;
  code: string;
  onChange: (code: string) => void;
  /** With tests there is also a Check button. */
  tests?: CodeTest[];
  height?: string;
  /** Called after Run and after Check. */
  onResult?: (result: RunResult, isCheck: boolean) => void;
  /** More buttons beside Run and Check. */
  children?: ReactNode;
};

/** The editor, the buttons and the results. Used in the playground, code lessons and the free preview. */
export function CodeRunner({ language, code, onChange, tests = [], height, onResult, children }: Props) {
  const t = useTranslations("playground");
  const { frame, isReady, onFrameLoad, isRunning, run } = useRunner();
  const isBrowser = useIsBrowser();
  const errorText = useRunError();
  const [result, setResult] = useState<RunResult | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const isDisabled = !isReady || isRunning;

  async function start(withTests: boolean) {
    if (language === "html") setPreview(code);
    const answer = await run(language, code, withTests ? tests : []);
    setResult(answer);
    onResult?.(answer, withTests);
  }

  return (
    <div className="space-y-4">
      <CodeEditor language={language} code={code} onChange={onChange} height={height} />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={tests.length > 0 ? secondaryButton : primaryButton} disabled={isDisabled} onClick={() => start(false)}>
          {isRunning ? t("running") : t("run")}
        </button>
        {tests.length > 0 && (
          <button type="button" className={primaryButton} disabled={isDisabled} onClick={() => start(true)}>
            {t("check")}
          </button>
        )}
        {children}
      </div>
      {language === "python" && <p className={muted}>{t("python_help")}</p>}
      {language === "html" ? preview !== null && <HtmlPreview code={preview} /> : <CodeOutput result={result} />}
      {language === "html" && result?.error && <p className="text-sm text-danger">{errorText(result.error)}</p>}
      {result && <TestResults results={result.results} />}
      {/* Never add allow-same-origin: student code must not reach the login cookie.
          In the HTML of the server it could load before React listens to onLoad. */}
      {isBrowser && (
        <iframe ref={frame} src="/runner.html" sandbox="allow-scripts" title={t("runner")} onLoad={onFrameLoad} hidden />
      )}
    </div>
  );
}
