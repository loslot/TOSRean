import { useSyncExternalStore } from "react";

const KEY = "motion";
const listeners = new Set<() => void>();

const isOff = () => localStorage.getItem(KEY) === "off";

/** globals.css stops the background animations while data-motion is "off". */
export function applyMotion() {
  document.documentElement.dataset.motion = isOff() ? "off" : "on";
}

export function saveMotion(isPaused: boolean) {
  localStorage.setItem(KEY, isPaused ? "off" : "on");
  applyMotion();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const useIsMotionPaused = () => useSyncExternalStore(subscribe, isOff, () => false);
