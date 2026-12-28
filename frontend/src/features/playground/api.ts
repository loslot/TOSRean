import type { CodeLanguage } from "./types";

/** Playground code is saved in this browser only. */
const key = (language: CodeLanguage) => `playground-${language}`;

export const loadCode = (language: CodeLanguage) => localStorage.getItem(key(language));
export const saveCode = (language: CodeLanguage, code: string) => localStorage.setItem(key(language), code);
export const clearCode = (language: CodeLanguage) => localStorage.removeItem(key(language));
