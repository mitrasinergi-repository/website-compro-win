import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

export default function Home_ProductsSection({ items = [] }) {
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
                <div className="mb-12 text-center">
                    <h2
                        className="font-bold"
                        style={{ fontSize: "32px", letterSpacing: "0.02em", color: "#3F7D5F" }}
                    >
                        {t("home.products.title")}
                    </h2>
                    <p
                        className="mx-auto mt-3 max-w-2xl"
                        style={{ fontSize: "16px", letterSpacing: "0.016em", color: "#6C757D" }}
                    >
                        {t("home.products.subtitle")}
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {items.slice(0, 6).map((item, idx) => (
                        <div
                            key={item.id || idx}
                            className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                        >
                            <div>
                                <div className="mb-4 aspect-video overflow-hidden rounded-lg bg-slate-100">
                                    <img
                                        src={item.image_url}
                                        alt={pick(item, "name")}
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                                <span
                                    className="mb-2 inline-block rounded-full px-3 py-1 text-xs font-semibold"
                                    style={{ backgroundColor: "#E2ECE6", color: "#3F7D5F" }}
                                >
                                    {pick(item, "category")}
                                </span>
                                <h3
                                    className="mb-2 font-semibold"
                                    style={{ fontSize: "20px", letterSpacing: "0.02em", color: "#2A322E" }}
                                >
                                    {pick(item, "name")}
                                </h3>
                                <p
                                    className="mb-5 leading-relaxed"
                                    style={{ fontSize: "16px", letterSpacing: "0.016em", color: "#6C757D" }}
                                >
                                    {pick(item, "description")}
                                </p>
                            </div>
                            <Link
                                to={`/products?product=${item.id}`}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
                                style={{ backgroundColor: "#3F7D5F" }}
                            >
                                {t("home.products.detail")}
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    ))}
                </div>

                <div className="mt-10 text-center">
                    <Link
                        to="/products"
                        className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                        style={{ backgroundColor: "#3F7D5F" }}
                    >
                        {t("home.products.explore")}
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
