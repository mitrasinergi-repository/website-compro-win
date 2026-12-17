import { ArrowRight } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";

export default function Home_PartnersSection({ items = [] }) {
    const { t, pick } = useLanguage();

    return (
        <section
            className="px-6 py-20"
            style={{
                backgroundColor: "#EEF3F0",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div className="mx-auto max-w-6xl">
                <div className="mb-12 text-center">
                    <h2
                        className="font-bold"
                        style={{ fontSize: "32px", letterSpacing: "0.02em", color: "#3F7D5F" }}
                    >
                        {t("home.partners.title")}
                    </h2>
                    <p
                        className="mx-auto mt-3 max-w-2xl"
                        style={{ fontSize: "16px", letterSpacing: "0.016em", color: "#6C757D" }}
                    >
                        {t("home.partners.subtitle")}
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {items.map((partner, idx) => (
                        <div
                            key={partner.id || idx}
                            className="flex flex-col justify-between rounded-xl bg-white p-6 shadow-sm"
                        >
                            <div>
                                <div className="mb-4 flex h-12 items-center">
                                    {partner.logo_url ? (
                                        <img
                                            src={partner.logo_url}
                                            alt={partner.name}
                                            className="h-8 w-auto object-contain"
                                        />
                                    ) : (
                                        <span className="text-base font-bold text-slate-800">
                                            {partner.name}
                                        </span>
                                    )}
                                </div>
                                <h3
                                    className="mb-2 font-semibold"
                                    style={{ fontSize: "20px", letterSpacing: "0.02em", color: "#2A322E" }}
                                >
                                    {partner.name}
                                </h3>
                                <p
                                    className="mb-4 leading-relaxed"
                                    style={{ fontSize: "16px", letterSpacing: "0.016em", color: "#6C757D" }}
                                >
                                    {pick(partner, "description")}
                                </p>
                            </div>
                            <a
                                href={partner.url || "#"}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                                style={{ color: "#3F7D5F" }}
                            >
                                {t("home.partners.visit")}
                                <ArrowRight className="h-3.5 w-3.5" />
                            </a>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
