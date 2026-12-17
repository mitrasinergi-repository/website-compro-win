import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

export default function Home_GallerySection({ items = [] }) {
    const { t, pick } = useLanguage();

    return (
        <section
            className="px-6 py-20"
            style={{
                backgroundColor: "#F8F9FA",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div className="mx-auto max-w-6xl">
                <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h2
                            className="font-bold"
                            style={{ fontSize: "32px", letterSpacing: "0.02em", color: "#3F7D5F" }}
                        >
                            {t("home.gallery.title")}
                        </h2>
                        <p
                            className="mt-2"
                            style={{ fontSize: "16px", letterSpacing: "0.016em", color: "#6C757D" }}
                        >
                            {t("home.gallery.subtitle")}
                        </p>
                    </div>
                    <Link
                        to="/gallery"
                        className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold transition hover:bg-slate-100"
                        style={{ borderColor: "#3F7D5F", color: "#3F7D5F" }}
                    >
                        {t("home.gallery.all")}
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>

                <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                    {items.slice(0, 6).map((item, idx) => (
                        <div
                            key={item.id || idx}
                            className="aspect-video overflow-hidden rounded-xl bg-slate-200"
                        >
                            <img
                                src={item.image_url}
                                alt={pick(item, "title") || `Gallery ${idx + 1}`}
                                className="h-full w-full object-cover transition duration-300 hover:scale-105"
                            />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
