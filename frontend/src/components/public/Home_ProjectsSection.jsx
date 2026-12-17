import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

export default function Home_ProjectsSection({ items = [] }) {
    const { t, pick } = useLanguage();
    const [activeIdx, setActiveIdx] = useState(0);
    const current = items[activeIdx] || items[0];

    if (!current) return null;

    return (
        <section
            className="px-6 py-20"
            style={{
                backgroundColor: "#F8F9FA",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div className="mx-auto max-w-6xl">
                <div className="mb-12 text-center">
                    <h2
                        className="font-bold"
                        style={{ fontSize: "32px", letterSpacing: "0.02em", color: "#3F7D5F" }}
                    >
                        {t("home.projects.title")}
                    </h2>
                    <p
                        className="mx-auto mt-3 max-w-2xl"
                        style={{ fontSize: "16px", letterSpacing: "0.016em", color: "#6C757D" }}
                    >
                        {t("home.projects.subtitle")}
                    </p>
                </div>

                <div className="grid grid-cols-1 items-center gap-8 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-2 lg:p-8">
                    <div className="space-y-4">
                        <span
                            className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
                            style={{ backgroundColor: "#E2ECE6", color: "#3F7D5F" }}
                        >
                            {pick(current, "category")}
                        </span>
                        <h3
                            className="leading-snug font-bold"
                            style={{ fontSize: "20px", letterSpacing: "0.02em", color: "#2A322E" }}
                        >
                            {pick(current, "title")}
                        </h3>
                        <p
                            className="leading-relaxed"
                            style={{ fontSize: "16px", letterSpacing: "0.016em", color: "#6C757D" }}
                        >
                            {pick(current, "description")}
                        </p>
                        <div className="pt-2">
                            <Link
                                to="/projects"
                                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
                                style={{ backgroundColor: "#3F7D5F" }}
                            >
                                {t("home.projects.detail")}
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    </div>

                    <div className="aspect-video overflow-hidden rounded-xl bg-slate-200">
                        <img
                            src={current.image_url}
                            alt={pick(current, "title")}
                            className="h-full w-full object-cover"
                        />
                    </div>
                </div>

                {items.length > 1 && (
                    <div className="mt-6 flex justify-center gap-2">
                        {items.map((_, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => setActiveIdx(idx)}
                                className="h-2.5 rounded-full transition-all"
                                style={{
                                    width: idx === activeIdx ? "24px" : "10px",
                                    backgroundColor: idx === activeIdx ? "#3F7D5F" : "#C3D5CB",
                                }}
                                aria-label={`Project ${idx + 1}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
