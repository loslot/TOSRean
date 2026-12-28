"use client";

import { useCallback, useRef, useState } from "react";
import { MAX_CODE_BYTES } from "../schemas";
import type { CodeLanguage, CodeTest, RunResult } from "../types";

/** A test is a selector. DOMParser never runs scripts. */
function checkHtml(code: string, tests: CodeTest[]): RunResult {
  const page = new DOMParser().parseFromString(code, "text/html");
  const results = tests.map(({ name, code: selector }) => {
    try {
      return { name, pass: page.querySelector(selector) !== null };
    } catch (error) {
      return { name, pass: false, error: String(error) };
    }
  });
  return { output: "", results, error: null };
}

/** Sends code to the sandboxed /runner.html. Render that iframe with the returned props. */
export function useRunner() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  const run = useCallback(async (language: CodeLanguage, code: string, tests: CodeTest[]): Promise<RunResult> => {
    if (new Blob([code]).size > MAX_CODE_BYTES) return { output: "", results: [], error: "Your code is longer than 20 KB." };
    if (language === "html") return checkHtml(code, tests);

    setIsRunning(true);
    const id = crypto.randomUUID();
    const result = await new Promise<RunResult>((resolve) => {
      const target = frame.current?.contentWindow;
      const onMessage = ({ source, data }: MessageEvent) => {
        if (source !== target || data?.id !== id) return;
        window.removeEventListener("message", onMessage);
        resolve(data);
      };
      window.addEventListener("message", onMessage);
      // A sandboxed page has no address, so the target must be "*".
      target?.postMessage({ id, language, code, tests }, "*");
    });
    setIsRunning(false);
    return result;
  }, []);

  return { frame, isReady, onFrameLoad: () => setIsReady(true), isRunning, run };
}
