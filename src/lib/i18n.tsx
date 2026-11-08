import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { track } from "./analytics";
import { USD_RATE } from "./grain-data";

export type Lang = "es" | "en";
/** A piece of copy in both languages. */
export type Bi<T = string> = { es: T; en: T };

const LangCtx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "es", setLang: () => {} });
const KEY = "grain-lang";

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("es");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === "es" || saved === "en") setLangState(saved);
    } catch {
      /* storage unavailable: keep Spanish */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "es" ? "es-MX" : "en";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* ignore */
    }
    track("cambio_idioma", { idioma: l });
  }, []);

  return <LangCtx.Provider value={{ lang, setLang }}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);

/** `t({ es, en })` picks the copy for the current language. */
export function useT() {
  const { lang } = useLang();
  return useCallback(<T,>(o: Bi<T>): T => o[lang], [lang]);
}

/** Formats an amount given in MXN: pesos in Spanish, dollars (converted with USD_RATE) in English. */
export function useMoney() {
  const { lang } = useLang();
  return useCallback(
    (mxn: number) =>
      lang === "es"
        ? mxn.toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 })
        : (mxn / USD_RATE).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }),
    [lang],
  );
}
