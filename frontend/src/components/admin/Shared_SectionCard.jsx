export default function Shared_SectionCard({
    title,
    description,
    saving,
    onSave,
    children,
}) {
    return (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">{title}</h2>
                <p className="text-xs text-slate-500">{description}</p>
            </div>
            <div>{children}</div>
            <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
                <button
                    type="button"
                    disabled={saving}
                    onClick={onSave}
                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
                >
                    {saving ? "Saving..." : "Save Changes"}
                </button>
            </div>
        </section>
    );
}
