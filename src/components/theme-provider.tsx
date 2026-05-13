"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
} from "react";

type Theme = "light" | "dark";
const STORAGE_KEY = "pulkit-portfolio-theme";
const THEME_CHANGE_EVENT = "pulkit-portfolio-theme-change";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (next: Theme) => void;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
  root.style.colorScheme = theme;
}

function readThemeFromDom(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

function subscribeThemeChanges(cb: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(THEME_CHANGE_EVENT, cb);
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) cb();
  });
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, cb);
  };
}

export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  /*
   * The pre-hydration script in `layout.tsx` already wrote the correct
   * `light`/`dark` class to <html> before React mounted, so we can read
   * it from the DOM via `useSyncExternalStore` without needing an effect.
   */
  const theme = useSyncExternalStore<Theme>(
    subscribeThemeChanges,
    readThemeFromDom,
    () => "dark",
  );

  const setTheme = useCallback((next: Theme): void => {
    applyTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* localStorage may be disabled (private mode); fall through */
    }
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  const toggle = useCallback((): void => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      theme: "dark",
      setTheme: () => undefined,
      toggle: () => undefined,
    };
  }
  return ctx;
}
