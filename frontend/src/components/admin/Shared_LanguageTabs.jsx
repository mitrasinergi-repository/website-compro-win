export default function Shared_LanguageTabs({ value, onChange }) {
    return (
        <div className="inline-flex rounded-lg border border-slate-300 bg-slate-100 p-1 text-xs font-semibold">
            <button
                type="button"
                onClick={() => onChange("id")}
                className={`rounded-md px-3.5 py-1.5 transition ${
                    value === "id"
                        ? "bg-slate-900 text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                }`}
            >
                Indonesia (ID)
            </button>
            <button
                type="button"
                onClick={() => onChange("en")}
                className={`rounded-md px-3.5 py-1.5 transition ${
                    value === "en"
                        ? "bg-slate-900 text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                }`}
            >
                English (EN)
            </button>
        </div>
    );
}
