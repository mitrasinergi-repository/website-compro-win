import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

export default function Home_HeroSection({ tagline, subtitle, bgImage }) {
    const { t } = useLanguage();

    return (
        <section
            className="relative overflow-hidden px-6 pt-36 pb-24 md:pt-44 md:pb-32"
            style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                backgroundImage: `linear-gradient(to right, rgba(28, 42, 35, 0.88), rgba(28, 42, 35, 0.55)), url('${bgImage}')`,
                backgroundSize: "cover",
                backgroundPosition: "center",
            }}
        >
            <div className="mx-auto max-w-6xl">
                <div className="max-w-2xl space-y-5">
                    <h1
                        className="leading-tight font-bold text-white"
                        style={{ fontSize: "48px", letterSpacing: "0.02em" }}
                    >
                        {tagline}
                    </h1>
                    <p
                        className="leading-relaxed text-slate-200"
                        style={{ fontSize: "16px", letterSpacing: "0.016em" }}
                    >
                        {subtitle}
                    </p>
                    <div className="flex flex-wrap gap-3 pt-2">
                        <Link
                            to="/products"
                            className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                            style={{ backgroundColor: "#3F7D5F" }}
                        >
                            {t("home.hero.viewProducts")}
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                            to="/contact"
                            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold transition hover:bg-slate-100"
                            style={{ color: "#2A322E" }}
                        >
                            {t("home.hero.contact")}
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
