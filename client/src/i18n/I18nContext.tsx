import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import zh from "./zh";
import en from "./en";

export type Language = "zh" | "en";

const translations = { zh, en } as const;

function getStoredLang(): Language {
  try {
    const stored = localStorage.getItem("lang");
    if (stored === "zh" || stored === "en") return stored;
  } catch {
    // ignore
  }
  return "zh";
}

function storeLang(lang: Language) {
  try {
    localStorage.setItem("lang", lang);
  } catch {
    // ignore
  }
}

interface I18nContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(getStoredLang);

  const setLang = useCallback((l: Language) => {
    storeLang(l);
    setLangState(l);
  }, []);

  const t = useCallback(
    (key: string): string => {
      const dict = translations[lang] as Record<string, string>;
      return dict[key] ?? key;
    },
    [lang],
  );

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useT(): (key: string) => string {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useT must be used within <I18nProvider>");
  return ctx.t;
}

export function useLang() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useLang must be used within <I18nProvider>");
  return { lang: ctx.lang, setLang: ctx.setLang };
}
