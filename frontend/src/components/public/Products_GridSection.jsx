import { useLanguage } from "../../i18n/LanguageContext";

export default function Products_GridSection({ items = [], selectedId = null }) {
    const { lang, pick } = useLanguage();

    return (
        <section
            className="px-6 pt-36 pb-20"
            style={{
                backgroundColor: "#F8F9FA",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div className="mx-auto max-w-6xl">
                <div className="mb-12 text-center">
                    <h1
                        className="font-bold"
                        style={{
                            fontSize: "40px",
                            letterSpacing: "0.02em",
                            color: "#3F7D5F",
                        }}
                    >
                        {lang === "id" ? "Semua Produk" : "All Products"}
                    </h1>
                    <p
                        className="mx-auto mt-3 max-w-2xl"
                        style={{
                            fontSize: "16px",
                            letterSpacing: "0.016em",
                            color: "#6C757D",
                        }}
                    >
                        {lang === "id"
                            ? "Jelajahi ekosistem produk perangkat keras dan perangkat lunak Wavetek."
                            : "Explore Wavetek's ecosystem of hardware and software products."}
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => {
                        const isHighlighted =
                            selectedId && String(item.id) === String(selectedId);
                        return (
                            <div
                                key={item.id}
                                id={`product-${item.id}`}
                                className={`flex flex-col justify-between overflow-hidden rounded-xl border bg-white p-5 shadow-sm transition hover:shadow-md ${
                                    isHighlighted
                                        ? "border-primary ring-2 ring-primary"
                                        : "border-slate-200"
                                }`}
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
                                        style={{
                                            backgroundColor: "#E2ECE6",
                                            color: "#3F7D5F",
                                        }}
                                    >
                                        {pick(item, "category")}
                                    </span>
                                    <h2
                                        className="mb-2 font-semibold"
                                        style={{
                                            fontSize: "20px",
                                            letterSpacing: "0.02em",
                                            color: "#2A322E",
                                        }}
                                    >
                                        {pick(item, "name")}
                                    </h2>
                                    <p
                                        className="leading-relaxed"
                                        style={{
                                            fontSize: "16px",
                                            letterSpacing: "0.016em",
                                            color: "#6C757D",
                                        }}
                                    >
                                        {pick(item, "description")}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
