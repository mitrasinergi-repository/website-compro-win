import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

export default function Home_CtaSection() {
    const { t } = useLanguage();

    return (
        <section
            className="px-6 py-16"
            style={{
                backgroundColor: "#F8F9FA",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div
                className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-2xl px-8 py-12 md:flex-row md:items-center"
                style={{ backgroundColor: "#1C2A23" }}
            >
                <div className="max-w-2xl space-y-2">
                    <h2
                        className="leading-snug font-bold text-white"
                        style={{ fontSize: "32px", letterSpacing: "0.02em" }}
                    >
                        {t("home.cta.title")}
                    </h2>
                    <p
                        className="text-slate-300"
                        style={{ fontSize: "16px", letterSpacing: "0.016em" }}
                    >
                        {t("home.cta.subtitle")}
                    </p>
                </div>
                <Link
                    to="/contact"
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold transition hover:bg-slate-100"
                    style={{ color: "#1C2A23" }}
                >
                    {t("home.cta.button")}
                    <ArrowRight className="h-4 w-4" />
                </Link>
            </div>
        </section>
    );
}
