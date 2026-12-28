export const TEXT_SIZES = ["normal", "large", "larger"] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

const KEY = "text-size";

export function readTextSize(): TextSize {
  const saved = localStorage.getItem(KEY);
  return TEXT_SIZES.find((size) => size === saved) ?? "normal";
}

/** The sizes are in globals.css. */
export function applyTextSize(size: TextSize) {
  document.documentElement.dataset.textSize = size;
}

export function saveTextSize(size: TextSize) {
  localStorage.setItem(KEY, size);
  applyTextSize(size);
}
