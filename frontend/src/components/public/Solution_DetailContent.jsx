import { ArrowRight, icons } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

function TownshipIcon({ className = "h-6 w-6" }) {
    return (
        <svg
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            aria-hidden="true"
        >
            <path
                d="M7 42V22.5C7 21.8 7.35 21.15 7.95 20.8L16.2 15.8C17.2 15.2 18.5 15.9 18.5 17.1V42"
                stroke="#3F7D5F"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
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
            <path
                d="M28 24H37.5C38.6 24 39.5 24.9 39.5 26V42"
                stroke="#3F7D5F"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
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
    if (!name || name === "township") return <TownshipIcon />;
    const pascal = name
        .split(/[-_\s]+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join("");
    const IconComp = icons[name] || icons[pascal];
    return IconComp ? (
        <IconComp className="h-6 w-6" style={{ color: "#3F7D5F" }} />
    ) : (
        <TownshipIcon />
    );
}

export default function Solution_DetailContent({ solution, otherSolutions = [] }) {
    const { lang, pick } = useLanguage();

    if (!solution) {
        return (
            <section
                className="px-6 pt-36 pb-20"
                style={{
                    backgroundColor: "#F8F9FA",
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
            >
                <div className="mx-auto max-w-4xl rounded-2xl bg-white p-10 text-center shadow-sm">
                    <h1 className="text-2xl font-bold text-[#2A322E]">
                        {lang === "id"
                            ? "Solusi tidak ditemukan"
                            : "Solution not found"}
                    </h1>
                    <Link
                        to="/"
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white"
                    >
                        {lang === "id" ? "Kembali ke Beranda" : "Back to Home"}
                    </Link>
                </div>
            </section>
        );
    }

    const title = pick(solution, "title");
    const shortDesc = pick(solution, "short_description");
    const fullDesc = pick(solution, "full_description");

    return (
        <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            {/* Header Section */}
            <section
                className="px-6 pt-36 pb-16"
                style={{ backgroundColor: "#EEF3F0" }}
            >
                <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                        {solution.icon && (
                            <div
                                className="inline-flex h-12 w-12 items-center justify-center rounded-xl"
                                style={{ backgroundColor: "#E2ECE6" }}
                            >
                                {renderIcon(solution.icon)}
                            </div>
                        )}
                        <h1
                            className="leading-tight font-bold"
                            style={{
                                fontSize: "40px",
                                letterSpacing: "0.02em",
                                color: "#3F7D5F",
                            }}
                        >
                            {title}
                        </h1>
                        {shortDesc && (
                            <p
                                className="leading-relaxed"
                                style={{
                                    fontSize: "16px",
                                    letterSpacing: "0.016em",
                                    color: "#6C757D",
                                }}
                            >
                                {shortDesc}
                            </p>
                        )}
                    </div>

                    {solution.cover_image_url && (
                        <div className="overflow-hidden rounded-2xl bg-white shadow-md lg:col-span-5">
                            <img
                                src={solution.cover_image_url}
                                alt={title}
                                className="aspect-video w-full object-cover"
                            />
                        </div>
                    )}
                </div>
            </section>

            {/* Full Description + Other Solutions Sidebar */}
            <section
                className="px-6 py-16"
                style={{ backgroundColor: "#F8F9FA" }}
            >
                <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12">
                    <article className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm lg:col-span-8">
                        <div
                            className="space-y-4 leading-relaxed [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
                            style={{
                                fontSize: "16px",
                                letterSpacing: "0.016em",
                                color: "#2A322E",
                            }}
                            dangerouslySetInnerHTML={{
                                __html: fullDesc || shortDesc || "",
                            }}
                        />
                    </article>

                    <aside className="space-y-6 lg:col-span-4">
                        {otherSolutions.length > 0 && (
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <h2 className="mb-4 text-lg font-bold text-[#2A322E]">
                                    {lang === "id"
                                        ? "Solusi Lainnya"
                                        : "Other Solutions"}
                                </h2>
                                <div className="space-y-2">
                                    {otherSolutions.map((item) => (
                                        <Link
                                            key={item.id}
                                            to={`/solutions/${item.id}`}
                                            className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium text-[#2A322E] transition hover:bg-[#EEF3F0] hover:text-[#3F7D5F]"
                                        >
                                            <span>{pick(item, "title")}</span>
                                            <ArrowRight className="h-4 w-4 shrink-0" />
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div
                            className="rounded-2xl p-6 text-white"
                            style={{ backgroundColor: "#1C2A23" }}
                        >
                            <h3 className="text-lg font-bold">
                                {lang === "id"
                                    ? "Butuh Konsultasi Solusi Ini?"
                                    : "Need Consultation on This Solution?"}
                            </h3>
                            <p className="mt-2 text-sm text-slate-300">
                                {lang === "id"
                                    ? "Diskusikan kebutuhan teknis perusahaan Anda bersama tim kami."
                                    : "Discuss your company's technical needs with our team."}
                            </p>
                            <Link
                                to="/contact"
                                className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
                            >
                                {lang === "id" ? "Hubungi Kami" : "Contact Us"}
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    </aside>
                </div>
            </section>
        </div>
    );
}
