import { ArrowRight, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

function getYoutubeEmbedUrl(url) {
    if (!url) return "";
    const match = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : "";
}

export default function Home_AboutSection({ companyName, description, videoUrl }) {
    const { t } = useLanguage();
    const embedUrl = getYoutubeEmbedUrl(videoUrl);

    return (
        <section
            className="px-6 py-20"
            style={{
                backgroundColor: "#F8F9FA",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
                <div className="space-y-4">
                    <h2
                        className="leading-snug font-bold"
                        style={{ fontSize: "32px", letterSpacing: "0.02em", color: "#3F7D5F" }}
                    >
                        {t("home.about.title")}
                    </h2>
                    <div
                        className="leading-relaxed"
                        style={{ fontSize: "16px", letterSpacing: "0.016em", color: "#6C757D" }}
                        dangerouslySetInnerHTML={{ __html: description }}
                    />
                    <div className="pt-2">
                        <Link
                            to="/about"
                            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                            style={{ backgroundColor: "#3F7D5F" }}
                        >
                            {t("home.about.more")}
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                </div>

                <div className="overflow-hidden rounded-2xl bg-slate-900 shadow-lg">
                    {embedUrl ? (
                        <iframe
                            src={embedUrl}
                            title={`${t("home.about.video")} ${companyName}`}
                            className="aspect-video w-full"
                            allowFullScreen
                        />
                    ) : (
                        <div className="flex aspect-video flex-col items-center justify-center gap-3 text-slate-300">
                            <div
                                className="flex h-14 w-14 items-center justify-center rounded-full"
                                style={{ backgroundColor: "#3F7D5F" }}
                            >
                                <Play className="h-6 w-6 text-white" />
                            </div>
                            <span className="text-xs tracking-wide">
                                {t("home.about.video")} {companyName}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
