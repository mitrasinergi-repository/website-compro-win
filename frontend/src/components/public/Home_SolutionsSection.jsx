import { ArrowRight, icons } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

function TownshipIcon() {
    return (
        <svg
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-12"
            aria-hidden="true"
        >
            {/* Left slanted-roof building */}
            <path
                d="M7 42V22.5C7 21.8 7.35 21.15 7.95 20.8L16.2 15.8C17.2 15.2 18.5 15.9 18.5 17.1V42"
                stroke="#3F7D5F"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            {/* Center taller tower + spire */}
            <path
                d="M18.5 16V10.5C18.5 9.4 19.4 8.5 20.5 8.5H26C27.1 8.5 28 9.4 28 10.5V42"
                stroke="#3F7D5F"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M23.25 4.5V8.5"
                stroke="#3F7D5F"
                strokeWidth="2.4"
                strokeLinecap="round"
            />
            {/* Right low building */}
            <path
                d="M28 24H37.5C38.6 24 39.5 24.9 39.5 26V42"
                stroke="#3F7D5F"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            {/* Ground baseline */}
            <path
                d="M6 42H40.5"
                stroke="#3F7D5F"
                strokeWidth="2.4"
                strokeLinecap="round"
            />
        </svg>
    );
}

function renderIcon(name) {
    if (!name || name === "township") {
        return <TownshipIcon />;
    }
    const pascal = name
        .split(/[-_\s]+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join("");
    const IconComp = icons[name] || icons[pascal];
    return IconComp ? (
        <IconComp
            className="h-11 w-11"
            strokeWidth={1.75}
            style={{ color: "#3F7D5F" }}
        />
    ) : (
        <TownshipIcon />
    );
}

export default function Home_SolutionsSection({ items = [] }) {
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
                        className="font-semibold"
                        style={{ fontSize: "32px", letterSpacing: "0.02em", color: "#3F7D5F" }}
                    >
                        {t("home.solutions.title")}
                    </h2>
                    <p
                        className="mx-auto mt-3 max-w-3xl leading-relaxed"
                        style={{ fontSize: "15px", letterSpacing: "0.016em", color: "#2A322E" }}
                    >
                        {t("home.solutions.subtitle")}
                    </p>
                </div>

                <div className="flex flex-wrap justify-center gap-6">
                    {items.slice(0, 6).map((item, idx) => (
                        <div
                            key={item.id || idx}
                            className="flex w-full flex-col justify-between rounded-2xl bg-white p-7 shadow-sm transition hover:shadow-md md:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
                        >
                            <div>
                                <div className="mb-4 inline-flex items-center justify-center">
                                    {renderIcon(item.icon)}
                                </div>
                                <h3
                                    className="mb-2.5 font-semibold"
                                    style={{ fontSize: "19px", letterSpacing: "0.01em", color: "#3F7D5F" }}
                                >
                                    {pick(item, "title")}
                                </h3>
                                <p
                                    className="mb-6 leading-relaxed"
                                    style={{ fontSize: "14px", letterSpacing: "0.01em", color: "#6C757D" }}
                                >
                                    {pick(item, "short_description")}
                                </p>
                            </div>
                            <div>
                                <Link
                                    to={`/solutions/${item.id}`}
                                    className="inline-flex items-center gap-3 rounded-full px-5 py-2.5 text-xs font-medium text-white transition hover:opacity-90"
                                    style={{ backgroundColor: "#3F7D5F" }}
                                >
                                    <span>{t("home.solutions.learn")}</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
