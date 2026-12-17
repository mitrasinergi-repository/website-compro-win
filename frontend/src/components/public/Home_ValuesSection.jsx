import { icons } from "lucide-react";

function renderIcon(name) {
    if (!name) return null;
    const pascal = name
        .split(/[-_\s]+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join("");
    const IconComp = icons[name] || icons[pascal];
    return IconComp ? <IconComp className="h-6 w-6" style={{ color: "#3F7D5F" }} /> : null;
}

export default function Home_ValuesSection({ items = [] }) {
    return (
        <section
            className="px-6 py-20"
            style={{
                backgroundColor: "#EEF3F0",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div className="mx-auto max-w-6xl">
                <div className="mb-12 text-center">
                    <h2
                        className="font-bold"
                        style={{
                            fontSize: "32px",
                            letterSpacing: "0.02em",
                            color: "#3F7D5F",
                        }}
                    >
                        Company Values
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {items.map((item, idx) => (
                        <div key={item.id || idx} className="rounded-xl bg-white p-6 shadow-sm">
                            <div
                                className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg"
                                style={{ backgroundColor: "#E2ECE6" }}
                            >
                                {renderIcon(item.icon)}
                            </div>
                            <h3
                                className="mb-2 font-semibold"
                                style={{
                                    fontSize: "20px",
                                    letterSpacing: "0.02em",
                                    color: "#2A322E",
                                }}
                            >
                                {item.title_id || item.title}
                            </h3>
                            <p
                                className="leading-relaxed"
                                style={{
                                    fontSize: "16px",
                                    letterSpacing: "0.016em",
                                    color: "#6C757D",
                                }}
                            >
                                {item.description_id || item.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
