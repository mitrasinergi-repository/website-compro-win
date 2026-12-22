import { useLanguage } from "../../i18n/LanguageContext";

const FALLBACK_VM_IMAGE =
    "https://placehold.co/700x560/E2ECE6/3F7D5F?text=Control+Room";

const DUMMY_VISION_ID =
    "Menjadi system integrator paling inovatif dan terpercaya di Indonesia yang menghubungkan, memberdayakan, dan memberikan nilai tambah bagi keberlanjutan bisnis mitra kami.";

const DUMMY_VISION_EN =
    "To become the most innovative and trusted system integrator in Indonesia that connects, empowers, and delivers added value for the sustainability of our partners' businesses.";

const DUMMY_MISSION_ID = [
    "Menghadirkan solusi terpadu yang tepat guna, efisien, dan berkualitas tinggi melalui keahlian rekayasa teknis (engineering excellence).",
    "Membangun kemitraan strategis jangka panjang bersama prinsipal teknologi dunia dan para pelaku industri.",
    "Memberikan pendampingan teknis dan pemeliharaan proaktif secara berkelanjutan demi kepuasan dan kesuksesan mitra.",
];

const DUMMY_MISSION_EN = [
    "Deliver integrated, efficient, and high-quality solutions through engineering excellence.",
    "Build long-term strategic partnerships with global technology principals and industry leaders.",
    "Provide continuous technical support and proactive maintenance for partner satisfaction and success.",
];

function resolveImageUrl(img, fallback) {
    if (!img) return fallback;
    if (typeof img === "string") return img;
    return img.image_url || img.file_url || img.url || img.path || fallback;
}

export default function About_VisionMissionSection({ profile }) {
    const { lang } = useLanguage();
    const isEn = lang === "en";

    const vmImage = resolveImageUrl(
        profile?.vision_mission_image,
        FALLBACK_VM_IMAGE,
    );

    const visionText = isEn
        ? profile?.vision_en || profile?.vision_id || DUMMY_VISION_EN
        : profile?.vision_id || profile?.vision_en || DUMMY_VISION_ID;

    const rawMission = isEn
        ? profile?.mission_en || profile?.mission_id
        : profile?.mission_id || profile?.mission_en;

    const isHtmlMission =
        typeof rawMission === "string" && /<[a-z][\s\S]*>/i.test(rawMission);

    const missionLines =
        !isHtmlMission && typeof rawMission === "string" && rawMission.trim()
            ? rawMission
                  .split(/\r?\n/)
                  .map((line) => line.replace(/^[-*•]\s*/, "").trim())
                  .filter(Boolean)
            : isEn
              ? DUMMY_MISSION_EN
              : DUMMY_MISSION_ID;

    return (
        <section
            className="px-6 py-20"
            style={{
                backgroundColor: "#F8F9FA",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
                {/* Left: Image */}
                <div className="overflow-hidden rounded-2xl bg-slate-200 shadow-lg lg:col-span-5">
                    <img
                        src={vmImage}
                        alt={isEn ? "Vision & Mission" : "Visi & Misi"}
                        className="aspect-[6/5] w-full object-cover"
                    />
                </div>

                {/* Right: Vision & Mission */}
                <div className="space-y-8 lg:col-span-7">
                    <div>
                        <h2
                            className="mb-3 font-bold"
                            style={{
                                fontSize: "28px",
                                letterSpacing: "0.02em",
                                color: "#3F7D5F",
                            }}
                        >
                            {isEn ? "Our Vision" : "Visi Kami"}
                        </h2>
                        <div
                            className="leading-relaxed"
                            style={{
                                fontSize: "15px",
                                letterSpacing: "0.016em",
                                color: "#2A322E",
                            }}
                            dangerouslySetInnerHTML={{ __html: visionText }}
                        />
                    </div>

                    <div>
                        <h2
                            className="mb-3 font-bold"
                            style={{
                                fontSize: "28px",
                                letterSpacing: "0.02em",
                                color: "#3F7D5F",
                            }}
                        >
                            {isEn ? "Our Mission" : "Misi Kami"}
                        </h2>
                        {isHtmlMission ? (
                            <div
                                className="space-y-2 leading-relaxed [&_li]:mb-2 [&_ul]:list-disc [&_ul]:pl-5"
                                style={{
                                    fontSize: "15px",
                                    letterSpacing: "0.016em",
                                    color: "#2A322E",
                                }}
                                dangerouslySetInnerHTML={{ __html: rawMission }}
                            />
                        ) : (
                            <ul
                                className="list-disc space-y-2 pl-5 leading-relaxed"
                                style={{
                                    fontSize: "15px",
                                    letterSpacing: "0.016em",
                                    color: "#2A322E",
                                }}
                            >
                                {missionLines.map((line, idx) => (
                                    <li key={idx}>{line}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
