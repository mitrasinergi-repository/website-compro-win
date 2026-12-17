import { useState } from "react";
import { icons } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";

function SatelliteDishDefaultIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 shrink-0"
            aria-hidden="true"
        >
            {/* Filled dish bowl */}
            <path
                d="M5.2 10.2A6.5 6.5 0 0 0 13.8 18.8L5.2 10.2Z"
                fill="#3F7D5F"
            />
            {/* Dish feed arm */}
            <path
                d="M10.2 13.8L13.4 10.6"
                stroke="#3F7D5F"
                strokeWidth="1.9"
                strokeLinecap="round"
            />
            <circle cx="13.8" cy="10.2" r="1.1" fill="#3F7D5F" />
            {/* Base stand */}
            <path
                d="M8.5 17.5L7 20.5H12.5L10.8 18.2"
                stroke="#3F7D5F"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            {/* Signal waves */}
            <path
                d="M14.5 6.8A4.2 4.2 0 0 1 17.2 9.5"
                stroke="#3F7D5F"
                strokeWidth="1.8"
                strokeLinecap="round"
            />
            <path
                d="M15.8 4.2A7.2 7.2 0 0 1 19.8 8.2"
                stroke="#3F7D5F"
                strokeWidth="1.8"
                strokeLinecap="round"
            />
        </svg>
    );
}

function renderIcon(name) {
    if (!name || name === "satellite-dish") {
        return <SatelliteDishDefaultIcon />;
    }
    const pascal = name
        .split(/[-_\s]+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join("");
    const IconComp = icons[name] || icons[pascal];
    return IconComp ? (
        <IconComp
            className="h-5 w-5 shrink-0"
            style={{ color: "#3F7D5F" }}
        />
    ) : (
        <SatelliteDishDefaultIcon />
    );
}

export default function Home_ServicesSection({ items = [] }) {
    const { t, pick } = useLanguage();
    const [activeIndex, setActiveIndex] = useState(0);
    const activeItem = items[activeIndex] || items[0];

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
                        className="font-semibold"
                        style={{ fontSize: "32px", letterSpacing: "0.02em", color: "#3F7D5F" }}
                    >
                        {t("home.services.title")}
                    </h2>
                    <p
                        className="mx-auto mt-3 max-w-3xl leading-relaxed"
                        style={{ fontSize: "15px", letterSpacing: "0.016em", color: "#2A322E" }}
                    >
                        {t("home.services.subtitle")}
                    </p>
                </div>

                {activeItem && (
                    <div className="grid grid-cols-1 overflow-hidden rounded-2xl bg-white shadow-sm lg:grid-cols-12">
                        <div className="flex max-h-[480px] flex-col justify-start space-y-3 overflow-y-auto p-6 sm:p-8 lg:col-span-5">
                            {items.map((item, idx) => {
                                const isActive = idx === activeIndex;
                                return (
                                    <button
                                        key={item.id || idx}
                                        type="button"
                                        onClick={() => setActiveIndex(idx)}
                                        className="flex w-full shrink-0 items-center gap-4 rounded-full px-4 py-3 text-left transition"
                                        style={{
                                            backgroundColor: isActive ? "#254B38" : "transparent",
                                            color: isActive ? "#FFFFFF" : "#3F7D5F",
                                        }}
                                    >
                                        <span
                                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                                            style={{ backgroundColor: "#E2ECE6" }}
                                        >
                                            {renderIcon(item.icon)}
                                        </span>
                                        <span
                                            className="truncate font-semibold"
                                            style={{ fontSize: "18px", letterSpacing: "0.01em" }}
                                        >
                                            {pick(item, "title")}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div
                            className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7"
                            style={{ backgroundColor: "#EEF3F0" }}
                        >
                            <div>
                                <h3
                                    className="mb-3 font-semibold"
                                    style={{ fontSize: "20px", letterSpacing: "0.01em", color: "#3F7D5F" }}
                                >
                                    {pick(activeItem, "title")}
                                </h3>
                                <p
                                    className="mb-7 leading-relaxed"
                                    style={{ fontSize: "15px", letterSpacing: "0.01em", color: "#2A322E" }}
                                >
                                    {pick(activeItem, "detail")}
                                </p>
                            </div>
                            <div className="mx-auto w-full max-w-lg overflow-hidden rounded-2xl bg-slate-200 shadow-sm">
                                <img
                                    src={
                                        activeItem.gallery?.image_url ||
                                        activeItem.gallery?.url ||
                                        activeItem.gallery?.file_url ||
                                        activeItem.image_url ||
                                        "https://placehold.co/800x520/E2ECE6/3F7D5F?text=Service+Preview"
                                    }
                                    alt={pick(activeItem, "title")}
                                    className="aspect-[16/10] w-full object-cover"
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
