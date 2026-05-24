import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Globe } from "lucide-react";
import en from "@/locales/en.json";
import hr from "@/locales/hr.json";
import it from "@/locales/it.json";
import de from "@/locales/de.json";
import fr from "@/locales/fr.json";
import bs from "@/locales/bs.json";
import sr from "@/locales/sr.json";
import sl from "@/locales/sl.json";
import tr from "@/locales/tr.json";

const LOCALES = { en, hr, bs, sr, sl, de, fr, it, tr } as const;

export type Lang = keyof typeof LOCALES;
export type TKey = keyof typeof en;
type Dictionary = Record<TKey, string>;

export const LANGS: { code: Lang; label: string; native: string; flag: string }[] = [
  { code: "en", label: "English",    native: "English",    flag: "🇬🇧" },
  { code: "hr", label: "Croatian",   native: "Hrvatski",   flag: "🇭🇷" },
  { code: "bs", label: "Bosnian",    native: "Bosanski",   flag: "🇧🇦" },
  { code: "sr", label: "Serbian",    native: "Srpski",     flag: "🇷🇸" },
  { code: "sl", label: "Slovenian",  native: "Slovenščina",flag: "🇸🇮" },
  { code: "it", label: "Italian",    native: "Italiano",   flag: "🇮🇹" },
  { code: "de", label: "German",     native: "Deutsch",    flag: "🇩🇪" },
  { code: "fr", label: "French",     native: "Français",   flag: "🇫🇷" },
  { code: "tr", label: "Turkish",    native: "Türkçe",     flag: "🇹🇷" },
];

const dictionaries: Record<Lang, Dictionary> = LOCALES;
const FALLBACK_LANG: Lang = "hr";
const STORAGE_KEY = "baya.lang";
const LEGACY_STORAGE_KEY = "lang";
const RTL_LANGS: Lang[] = [];
const HTML_LANG: Record<Lang, string> = {
  en: "en",
  hr: "hr",
  bs: "bs",
  sr: "sr-Latn",
  sl: "sl",
  it: "it",
  de: "de",
  fr: "fr",
  tr: "tr",
};

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: TKey) => string };
const I18nCtx = createContext<Ctx | null>(null);

const isValidLang = (v: string | null): v is Lang =>
  !!v && Object.prototype.hasOwnProperty.call(dictionaries, v);

function getStoredLang(): Lang | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (isValidLang(stored)) return stored;

  const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
  if (isValidLang(legacy)) return legacy;

  return null;
}

function detectBrowserLang(): Lang {
  if (typeof navigator === "undefined") return FALLBACK_LANG;
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const raw of langs) {
    const code = String(raw).toLowerCase().split("-")[0];
    if (isValidLang(code)) return code;
  }
  return FALLBACK_LANG;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(FALLBACK_LANG);

  useEffect(() => {
    setLangState(getStoredLang() ?? FALLBACK_LANG);
  }, []);

  useEffect(() => {
    const selected = dictionaries[lang] ? lang : FALLBACK_LANG;
    if (selected !== lang) {
      setLangState(selected);
      return;
    }

    document.documentElement.lang = HTML_LANG[selected];
    document.documentElement.dir = RTL_LANGS.includes(selected) ? "rtl" : "ltr";
    localStorage.setItem(STORAGE_KEY, selected);
    localStorage.setItem(LEGACY_STORAGE_KEY, selected);
  }, [lang]);

  const value = useMemo<Ctx>(() => {
    const current = dictionaries[lang] ?? dictionaries[FALLBACK_LANG];
    return {
      lang,
      setLang: setLangState,
      t: (key) => current[key] ?? key,
    };
  }, [lang]);

  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export function useTranslation() {
  const ctx = useContext(I18nCtx);
  if (!ctx) throw new Error("useTranslation must be used inside I18nProvider");
  return ctx;
}

export const useI18n = useTranslation;

// ============= Currency =============
export type Currency = "EUR" | "USD" | "BAM";
export const CURRENCIES: { code: Currency; symbol: string; label: string; rateFromEur: number }[] = [
  { code: "EUR", symbol: "€",  label: "Euro",                rateFromEur: 1 },
  { code: "USD", symbol: "$",  label: "US Dollar",           rateFromEur: 1.08 },
  { code: "BAM", symbol: "KM", label: "Konvertibilna marka", rateFromEur: 1.95583 },
];

type CurCtx = {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  symbol: string;
  format: (eur: number) => string;
};
const CurrencyCtx = createContext<CurCtx | null>(null);

const isValidCurrency = (v: string | null): v is Currency =>
  !!v && CURRENCIES.some((c) => c.code === v);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurState] = useState<Currency>(() => {
    if (typeof window === "undefined") return "EUR";
    const saved = localStorage.getItem("currency");
    return isValidCurrency(saved) ? saved : "EUR";
  });

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("currency", currency);
  }, [currency]);

  const def = CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0];
  const format = (eur: number) => {
    const v = eur * def.rateFromEur;
    const rounded = v >= 100 ? Math.round(v) : Math.round(v * 100) / 100;
    return def.code === "BAM" ? `${rounded} KM` : `${def.symbol}${rounded}`;
  };

  return (
    <CurrencyCtx.Provider value={{ currency, setCurrency: setCurState, symbol: def.symbol, format }}>
      {children}
    </CurrencyCtx.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyCtx);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}

export function LangSwitcher({ className }: { className?: string }) {
  const { lang, setLang } = useTranslation();
  const [open, setOpen] = useState(false);
  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  return (
    <div className={"relative inline-block " + (className ?? "")}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border/60 bg-background/60 text-xs font-semibold text-foreground hover:border-primary/40 transition"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Globe size={12} className="text-primary" />
        <span>{current.flag}</span>
        <span className="uppercase tracking-wider">{current.code}</span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            role="listbox"
            className="absolute right-0 mt-2 z-50 w-52 max-h-80 overflow-y-auto rounded-2xl border border-border/60 bg-card/95 backdrop-blur-xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)] p-1"
          >
            {LANGS.map((l) => (
              <button
                key={l.code}
                role="option"
                aria-selected={l.code === lang}
                onClick={() => { setLang(l.code); setOpen(false); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-left transition ${
                  l.code === lang
                    ? "bg-primary/15 text-primary"
                    : "text-foreground hover:bg-primary/10"
                }`}
              >
                <span className="text-base leading-none">{l.flag}</span>
                <span className="flex-1">{l.native}</span>
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{l.code}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
