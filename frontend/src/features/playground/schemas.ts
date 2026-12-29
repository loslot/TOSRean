import type { CodeLanguage } from "./types";

export const MAX_CODE_BYTES = 20 * 1024;

/** Errors that are not from the student's code, and their translation keys. The last two come from /runner.html. */
export const TOO_LONG = "Your code is longer than 20 KB.";
export const KNOWN_ERRORS = {
  [TOO_LONG]: "too_long",
  "Stopped: the code ran longer than 5 seconds.": "stopped",
  "Could not load Python. Check your internet connection.": "python_failed",
} as const;

export const LANGUAGES: { value: CodeLanguage; label: string }[] = [
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
  { value: "html", label: "HTML & CSS" },
];

export const EXAMPLES: Record<CodeLanguage, string> = {
  javascript: 'const name = "Sokha";\n\nfor (let i = 1; i <= 3; i++) {\n  console.log(`${i}. Hello, ${name}!`);\n}\n',
  python: 'name = "Sokha"\n\nfor i in range(1, 4):\n    print(f"{i}. Hello, {name}!")\n',
  html: '<style>\n  h1 { color: royalblue; }\n</style>\n\n<h1>Hello, Sokha!</h1>\n<p>Change this text.</p>\n',
};
