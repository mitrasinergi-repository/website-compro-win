import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import translations from "./translations";

const STORAGE_KEY = "wavetek_lang";
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
    const [lang, setLangState] = useState(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved === "en" || saved === "id" ? saved : "id";
    });

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, lang);
        document.documentElement.lang = lang;
    }, [lang]);

    const setLang = useCallback((next) => setLangState(next), []);
    const toggleLang = useCallback(
        () => setLangState((prev) => (prev === "id" ? "en" : "id")),
        [],
    );

    // Static UI text: t("nav.home")
    const t = useCallback(
        (key) => translations[lang]?.[key] ?? translations.id[key] ?? key,
        [lang],
    );

    // Bilingual data field from backend: pick(item, "title") -> item.title_id / item.title_en
    // Falls back to the other language, then to the plain field.
    const pick = useCallback(
        (item, field) => {
            if (!item) return "";
            const other = lang === "id" ? "en" : "id";
            return item[`${field}_${lang}`] || item[`${field}_${other}`] || item[field] || "";
        },
        [lang],
    );

    const value = useMemo(
        () => ({ lang, setLang, toggleLang, t, pick }),
        [lang, setLang, toggleLang, t, pick],
    );

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
    const ctx = useContext(LanguageContext);
    if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
    return ctx;
}
