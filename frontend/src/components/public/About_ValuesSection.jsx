import { icons } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";

function renderIcon(name) {
    if (!name) return null;
    const pascal = name
        .split(/[-_\s]+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join("");
    const IconComp = icons[name] || icons[pascal] || icons.Handshake;
    return <IconComp className="h-6 w-6" style={{ color: "#3F7D5F" }} />;
}

export default function About_ValuesSection({ items = [] }) {
    const { lang } = useLanguage();
    const isEn = lang === "en";

    const sectionTitle = isEn ? "Our Core Values" : "Nilai-Nilai Utama Kami";

    return (
        <section
            className="px-6 py-16"
            style={{
                backgroundColor: "#F8F9FA",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div className="mx-auto max-w-5xl">
                <h2
                    className="mb-10 text-center font-bold"
                    style={{
                        fontSize: "28px",
                        letterSpacing: "0.02em",
                        color: "#3F7D5F",
                    }}
                >
                    {sectionTitle}
                </h2>

                <div className="flex flex-wrap justify-center gap-6">
                    {items.map((item, idx) => (
                        <div
                            key={item.id || idx}
                            className="w-full rounded-2xl bg-white p-7 shadow-sm transition hover:shadow-md sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
                        >
                            <div
                                className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl"
                                style={{ backgroundColor: "#E2ECE6" }}
                            >
                                {renderIcon(item.icon)}
                            </div>
                            <h3
                                className="mb-2 font-bold"
                                style={{
                                    fontSize: "18px",
                                    letterSpacing: "0.015em",
                                    color: "#3F7D5F",
                                }}
                            >
                                {isEn
                                    ? item.title_en || item.title_id || item.title
                                    : item.title_id || item.title_en || item.title}
                            </h3>
                            <p
                                className="leading-relaxed"
                                style={{
                                    fontSize: "14px",
                                    letterSpacing: "0.016em",
                                    color: "#6C757D",
                                }}
                            >
                                {isEn
                                    ? item.description_en ||
                                      item.description_id ||
                                      item.description
                                    : item.description_id ||
                                      item.description_en ||
                                      item.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
