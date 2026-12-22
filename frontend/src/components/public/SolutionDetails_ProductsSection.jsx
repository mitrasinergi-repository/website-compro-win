import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

const FALLBACK_PRODUCTS = Array.from({ length: 3 }, (_, i) => ({
    id: `fallback-${i + 1}`,
    category_id: "Telecom & Broadband",
    category_en: "Telecom & Broadband",
    name_id: "ConnectMaster™",
    name_en: "ConnectMaster™",
    description_id:
        "Platform perangkat lunak standar industri untuk perencanaan jaringan, inventarisasi aset GIS, dan digital twin.",
    description_en:
        "Industry-standard software platform for network planning, GIS asset inventory, and digital twin.",
    image_url:
        "https://placehold.co/600x360/1A2E25/FFFFFF?text=ConnectMaster+Preview",
}));

export default function SolutionDetails_ProductsSection({
    solutionTitle = "Network Design & FTTx Engineering",
    products = [],
}) {
    const { lang, pick } = useLanguage();

    const displayProducts =
        Array.isArray(products) && products.length > 0
            ? products.slice(0, 3)
            : FALLBACK_PRODUCTS;

    const sectionTitle =
        lang === "id"
            ? `Produk Untuk ${solutionTitle}`
            : `Products for ${solutionTitle}`;

    return (
        <section
            className="bg-white px-6 py-16 md:py-20"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
            <div className="mx-auto max-w-6xl">
                <h2
                    className="mb-10 text-center leading-snug font-bold text-[#3F7D5F] md:mb-12"
                    style={{
                        fontSize: "clamp(24px, 3vw, 32px)",
                        letterSpacing: "0.02em",
                    }}
                >
                    {sectionTitle}
                </h2>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                    {displayProducts.map((item) => {
                        const categoryLabel =
                            pick(item, "category") ||
                            item.category?.name_id ||
                            item.category?.name ||
                            (lang === "id"
                                ? "Telecom & Broadband"
                                : "Telecom & Broadband");
                        const productName =
                            pick(item, "name") || "ConnectMaster™";
                        const productDesc =
                            pick(item, "description") ||
                            (lang === "id"
                                ? "Platform perangkat lunak standar industri untuk perencanaan jaringan, inventarisasi aset GIS, dan digital twin."
                                : "Industry-standard software platform for network planning, GIS asset inventory, and digital twin.");
                        const productImg =
                            item.image_url ||
                            "https://placehold.co/600x360/EEF3F0/3F7D5F?text=Product";

                        return (
                            <article
                                key={item.id}
                                className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition hover:shadow-[0_12px_36px_rgba(0,0,0,0.1)]"
                            >
                                <div>
                                    <div className="mb-5 aspect-[16/10] w-full overflow-hidden rounded-lg bg-slate-100">
                                        <img
                                            src={productImg}
                                            alt={productName}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>

                                    <span
                                        className="mb-3 inline-block rounded-full px-3.5 py-1 text-xs font-semibold"
                                        style={{
                                            backgroundColor: "#E2ECE6",
                                            color: "#3F7D5F",
                                        }}
                                    >
                                        {categoryLabel}
                                    </span>

                                    <h3
                                        className="mb-2 font-semibold text-[#3F7D5F]"
                                        style={{
                                            fontSize: "20px",
                                            letterSpacing: "0.02em",
                                        }}
                                    >
                                        {productName}
                                    </h3>

                                    <p
                                        className="mb-6 line-clamp-3 text-sm leading-relaxed"
                                        style={{
                                            letterSpacing: "0.016em",
                                            color: "#6C757D",
                                        }}
                                    >
                                        {productDesc}
                                    </p>
                                </div>

                                <Link
                                    to={`/products?selected=${item.id}`}
                                    className="inline-flex w-full items-center justify-center rounded-full bg-[#3F7D5F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#31644B]"
                                >
                                    {lang === "id"
                                        ? "Detail Produk"
                                        : "Product Details"}
                                </Link>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
