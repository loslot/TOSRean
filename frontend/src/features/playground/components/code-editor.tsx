"use client";

import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import CodeMirror, { EditorView } from "@uiw/react-codemirror";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useMemo } from "react";
import type { CodeLanguage } from "../types";

const EXTENSIONS = { javascript, python, html };

type Props = { language: CodeLanguage; code: string; onChange: (code: string) => void; height?: string };

export function CodeEditor({ language, code, onChange, height = "20rem" }: Props) {
  const t = useTranslations("playground");
  const { resolvedTheme } = useTheme();
  const label = t("editor");
  const extensions = useMemo(
    () => [EXTENSIONS[language](), EditorView.lineWrapping, EditorView.contentAttributes.of({ "aria-label": label })],
    [language, label],
  );

  return (
    <CodeMirror
      value={code}
      onChange={onChange}
      height={height}
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      extensions={extensions}
      // The Tab key moves to the next control, so keyboard users are not trapped in the editor.
      indentWithTab={false}
      className="overflow-hidden rounded-md border border-line text-sm"
    />
  );
}
