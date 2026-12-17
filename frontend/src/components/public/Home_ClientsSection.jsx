import { useLanguage } from "../../i18n/LanguageContext";

export default function Home_ClientsSection({ items = [] }) {
    const { t } = useLanguage();

    return (
        <section
            className="px-6 py-16"
            style={{
                backgroundColor: "#F8F9FA",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                <div className="max-w-sm space-y-2">
                    <h2
                        className="leading-snug font-bold"
                        style={{ fontSize: "32px", letterSpacing: "0.02em", color: "#3F7D5F" }}
                    >
                        {t("home.clients.title")}
                    </h2>
                    <p style={{ fontSize: "16px", letterSpacing: "0.016em", color: "#6C757D" }}>
                        {t("home.clients.subtitle")}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-8">
                    {items.map((client, idx) => (
                        <div
                            key={client.id || idx}
                            className="flex h-14 items-center justify-center rounded-lg bg-white px-5 shadow-xs"
                        >
                            {client.logo_url ? (
                                <img
                                    src={client.logo_url}
                                    alt={client.name}
                                    className="h-8 w-auto object-contain"
                                />
                            ) : (
                                <span className="text-sm font-bold text-slate-700">{client.name}</span>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
