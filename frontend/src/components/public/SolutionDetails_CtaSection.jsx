import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

export default function SolutionDetails_CtaSection() {
    const { lang } = useLanguage();

    const title =
        lang === "id"
            ? "Siap Membangun Masa Depan Terhubung Bersama Kami?"
            : "Ready to Build a Connected Future With Us?";
    const subtitle =
        lang === "id"
            ? "Diskusikan kebutuhan integrasi sistem, manajemen jaringan, dan pemantauan IoT Anda bersama tim ahli kami"
            : "Discuss your system integration, network management, and IoT monitoring needs with our expert team";
    const buttonText =
        lang === "id" ? "Hubungi Tim Kami" : "Contact Our Team";

    return (
        <section
            className="px-6 py-12 md:py-16"
            style={{
                backgroundColor: "#F8F9FA",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div
                className="relative mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 overflow-hidden rounded-2xl px-8 py-10 md:flex-row md:items-center md:px-12 md:py-12"
                style={{
                    background:
                        "linear-gradient(120deg, #1C2A23 0%, #23382E 65%, #2B4A3B 100%)",
                }}
            >
                <div className="relative z-10 max-w-2xl space-y-2.5">
                    <h2
                        className="leading-snug font-bold text-white"
                        style={{
                            fontSize: "clamp(24px, 3vw, 32px)",
                            letterSpacing: "0.02em",
                        }}
                    >
                        {title}
                    </h2>
                    <p
                        className="text-sm leading-relaxed text-slate-300 md:text-base"
                        style={{ letterSpacing: "0.016em" }}
                    >
                        {subtitle}
                    </p>
                </div>

                <Link
                    to="/contact"
                    className="relative z-10 inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold transition hover:bg-slate-100"
                    style={{ color: "#1C2A23" }}
                >
                    {buttonText}
                    <ArrowRight className="h-4 w-4" />
                </Link>
            </div>
        </section>
    );
}
