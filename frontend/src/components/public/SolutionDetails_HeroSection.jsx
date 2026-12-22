import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

const FALLBACK_SOLUTION = {
    id: 1,
    title_id: "Network Design & FTTx Engineering",
    title_en: "Network Design & FTTx Engineering",
    short_description_id:
        "Solusi Network Design & FTTx Engineering dari PT Wavetek Integra Nusa dirancang untuk mempercepat dan mempresisi seluruh tahapan perancangan infrastruktur serat optik Anda.",
    short_description_en:
        "PT Wavetek Integra Nusa's Network Design & FTTx Engineering solution is designed to accelerate and bring precision to every stage of your fiber optic infrastructure planning.",
    full_description_id:
        "<p>Solusi Network Design &amp; FTTx Engineering dari PT Wavetek Integra Nusa dirancang untuk mempercepat dan mempresisi seluruh tahapan perancangan infrastruktur serat optik Anda. Mulai dari pemetaan rute kabel, perencanaan topologi jaringan, hingga kalkulasi kebutuhan material (Bill of Materials/BoQ) secara otomatis. Melalui pendekatan terintegrasi ini, kami membantu operator dan pengembang kawasan menekan biaya rekayasa, meminimalkan risiko kesalahan di lapangan, serta memastikan percepatan time-to-market.</p>",
    full_description_en:
        "<p>PT Wavetek Integra Nusa's Network Design &amp; FTTx Engineering solution is designed to accelerate and bring precision to every stage of your fiber optic infrastructure planning. From cable route mapping and network topology planning to automated Bill of Materials (BoQ) calculations. Through this integrated approach, we help operators and estate developers reduce engineering costs, minimize field errors, and accelerate time-to-market.</p>",
    cover_image_url:
        "https://placehold.co/720x480/FFFFFF/3F7D5F?text=FTTx+Network+Diagram",
};

export default function SolutionDetails_HeroSection({ solution }) {
    const { lang, pick } = useLanguage();
    const activeSolution = solution || FALLBACK_SOLUTION;

    const title = pick(activeSolution, "title") || FALLBACK_SOLUTION.title_id;
    const shortDesc = pick(activeSolution, "short_description");
    const fullDesc = pick(activeSolution, "full_description");
    const coverImage =
        activeSolution.cover_image_url || FALLBACK_SOLUTION.cover_image_url;

    const descriptionHtml =
        fullDesc ||
        shortDesc ||
        (lang === "id"
            ? FALLBACK_SOLUTION.full_description_id
            : FALLBACK_SOLUTION.full_description_en);

    return (
        <section
            className="px-6 pt-28 pb-14 md:pt-32 md:pb-20"
            style={{
                backgroundColor: "#EEF3F0",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div className="mx-auto max-w-6xl">
                {/* Breadcrumb */}
                <nav
                    aria-label="Breadcrumb"
                    className="mb-8 flex flex-wrap items-center gap-2 text-xs md:text-sm"
                    style={{ color: "#6C757D" }}
                >
                    <Link
                        to="/"
                        className="transition hover:text-[#3F7D5F]"
                    >
                        {lang === "id" ? "Beranda" : "Home"}
                    </Link>
                    <span>/</span>
                    <Link
                        to="/#solutions"
                        className="transition hover:text-[#3F7D5F]"
                    >
                        {lang === "id" ? "Solutions" : "Solutions"}
                    </Link>
                    <span>/</span>
                    <span className="font-medium text-[#2A322E]">{title}</span>
                </nav>

                {/* Title */}
                <h1
                    className="leading-tight font-bold text-[#3F7D5F]"
                    style={{
                        fontSize: "clamp(28px, 4vw, 40px)",
                        letterSpacing: "0.02em",
                    }}
                >
                    {title}
                </h1>

                {/* Divider */}
                <hr className="my-7 border-t border-[#CFDCD4]" />

                {/* 2-Column Content */}
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                    {/* Left Image Card */}
                    <div className="lg:col-span-6">
                        <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
                            <img
                                src={coverImage}
                                alt={title}
                                className="aspect-[4/3] w-full object-cover"
                            />
                        </div>
                    </div>

                    {/* Right Description */}
                    <div className="lg:col-span-6">
                        <div
                            className="space-y-4 leading-relaxed [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
                            style={{
                                fontSize: "16px",
                                letterSpacing: "0.016em",
                                color: "#3A4540",
                            }}
                            dangerouslySetInnerHTML={{
                                __html: descriptionHtml,
                            }}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
