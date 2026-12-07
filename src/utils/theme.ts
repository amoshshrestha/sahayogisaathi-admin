import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "adminTheme";

const listeners = new Set<() => void>();

function readStored(): Theme | null {
  try {
    const value =
      localStorage.getItem(STORAGE_KEY);

    return value === "light" ||
      value === "dark"
      ? value
      : null;
  } catch {
    return null;
  }
}

let current: Theme = readStored() ?? "light";

function apply(theme: Theme) {
  document.documentElement.classList.toggle(
    "dark",
    theme === "dark"
  );
}

export function initTheme() {
  apply(current);
}

export function setTheme(theme: Theme) {
  current = theme;

  apply(theme);

  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
  }

  listeners.forEach((listener) => listener());
}

export function toggleTheme() {
  setTheme(
    current === "dark" ? "light" : "dark"
  );
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);

      return () => listeners.delete(listener);
    },
    () => current
  );
}
