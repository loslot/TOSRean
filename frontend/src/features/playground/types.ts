export type CodeLanguage = "javascript" | "python" | "html";

/** `code` is an expression that must be true. For HTML it is a CSS selector that must exist. */
export type CodeTest = { name: string; code: string };

export type TestResult = { name: string; pass: boolean; error?: string };
export type RunResult = { output: string; results: TestResult[]; error: string | null };
