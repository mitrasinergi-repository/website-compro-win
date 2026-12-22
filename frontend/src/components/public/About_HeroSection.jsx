import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

const FALLBACK_IMAGES = [
    "https://placehold.co/600x400/E2ECE6/3F7D5F?text=Wavetek+Event+1",
    "https://placehold.co/600x420/E2ECE6/3F7D5F?text=Wavetek+Team",
    "https://placehold.co/600x400/E2ECE6/3F7D5F?text=Wavetek+Event+2",
];

function resolveImageUrl(img, fallback) {
    if (!img) return fallback;
    if (typeof img === "string") return img;
    return img.image_url || img.file_url || img.url || img.path || fallback;
}

export default function About_HeroSection({ profile }) {
    const { lang } = useLanguage();
    const isEn = lang === "en";

    const pageTitle = isEn
        ? "About PT. Wavetek Integra Nusa"
        : "Tentang PT. Wavetek Integra Nusa";

    const tagline = isEn
        ? profile?.tagline_en ||
          "Growing Together Through Synergy & Reliable Digital Infrastructure"
        : profile?.tagline_id ||
          "Tumbuh Bersama Melalui Sinergi & Infrastruktur Digital yang Andal";

    const subtitle = isEn
        ? profile?.tagline_subtitle_en ||
          "Combining engineering expertise and global technology partnerships to support every step of your business transformation."
        : profile?.tagline_subtitle_id ||
          "Menggabungkan keahlian engineering dan kemitraan teknologi global untuk mendampingi setiap langkah transformasi bisnis Anda.";

    const img1 = resolveImageUrl(
        profile?.about_image1 || profile?.about_image_1,
        FALLBACK_IMAGES[0],
    );
    const img2 = resolveImageUrl(
        profile?.about_image2 || profile?.about_image_2,
        FALLBACK_IMAGES[1],
    );
    const img3 = resolveImageUrl(
        profile?.about_image3 || profile?.about_image_3,
        FALLBACK_IMAGES[2],
    );

    return (
        <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            {/* Hero Banner — tinggi mengikuti Home_HeroSection */}
            <section
                className="relative flex min-h-[480px] w-full flex-col justify-between px-6 pt-28 pb-16 md:min-h-[480px]"
                style={{ backgroundColor: "#EEF3F0" }}
            >
                <div className="mx-auto w-full max-w-6xl">
                    {/* Breadcrumb */}
                    <nav
                        className="flex items-center gap-2 text-sm"
                        style={{ color: "#6C757D" }}
                        aria-label="Breadcrumb"
                    >
                        <Link to="/" className="transition hover:underline">
                            {isEn ? "Home" : "Beranda"}
                        </Link>
                        <span>/</span>
                        <span
                            className="font-medium"
                            style={{ color: "#2A322E" }}
                        >
                            {isEn ? "About" : "Tentang"}
                        </span>
                    </nav>
                </div>

                {/* Centered Title */}
                <div className="mx-auto my-auto max-w-4xl text-center">
                    <h1
                        className="leading-tight font-bold"
                        style={{
                            fontSize: "clamp(32px, 4.5vw, 48px)",
                            letterSpacing: "0.02em",
                            color: "#3F7D5F",
                        }}
                    >
                        {pageTitle}
                    </h1>
                </div>

                <div className="h-5" />
            </section>

            {/* 3-Image Collage & Tagline */}
            <section
                className="px-6 py-16"
                style={{ backgroundColor: "#F8F9FA" }}
            >
                <div className="mx-auto max-w-6xl">
                    <div className="mb-14 grid grid-cols-1 items-center gap-6 md:grid-cols-3">
                        <div className="overflow-hidden rounded-2xl bg-slate-200 shadow-md">
                            <img
                                src={img1}
                                alt="Wavetek activity 1"
                                className="aspect-[4/3] w-full object-cover transition duration-300 hover:scale-105"
                            />
                        </div>
                        <div className="overflow-hidden rounded-2xl bg-slate-200 shadow-lg md:-mt-8">
                            <img
                                src={img2}
                                alt="Wavetek team"
                                className="aspect-[4/3] w-full object-cover transition duration-300 hover:scale-105"
                            />
                        </div>
                        <div className="overflow-hidden rounded-2xl bg-slate-200 shadow-md">
                            <img
                                src={img3}
                                alt="Wavetek activity 2"
                                className="aspect-[4/3] w-full object-cover transition duration-300 hover:scale-105"
                            />
                        </div>
                    </div>

                    {/* Tagline */}
                    <div className="mx-auto max-w-4xl text-center">
                        <h2
                            className="mb-3 leading-snug font-bold italic"
                            style={{
                                fontSize: "clamp(22px, 2.8vw, 30px)",
                                letterSpacing: "0.015em",
                                color: "#3F7D5F",
                            }}
                        >
                            {tagline}
                        </h2>
                        <p
                            className="mx-auto max-w-2xl leading-relaxed"
                            style={{
                                fontSize: "15px",
                                letterSpacing: "0.016em",
                                color: "#6C757D",
                            }}
                        >
                            {subtitle}
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}
