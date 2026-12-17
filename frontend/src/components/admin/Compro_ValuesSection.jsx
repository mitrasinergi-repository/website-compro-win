import { icons, Pencil, Plus, Trash2 } from "lucide-react";

function renderIcon(name) {
    if (!name) return <span className="text-slate-400">-</span>;
    const pascal = name
        .split(/[-_\s]+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join("");
    const IconComp = icons[name] || icons[pascal];
    if (IconComp) {
        return <IconComp className="h-5 w-5 text-slate-700" title={name} />;
    }
    return <span className="font-mono text-xs text-slate-600">{name}</span>;
}

export default function Compro_ValuesSection({ values, onAdd, onEdit, onDelete }) {
    return (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-base font-semibold text-slate-900">
                        Company Values
                    </h2>
                    <p className="text-xs text-slate-500">
                        Kelola nilai-nilai perusahaan beserta ikon, urutan, dan konten 2 bahasa.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onAdd}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800"
                >
                    <Plus className="h-4 w-4" />
                    Tambah Value
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="py-2.5 pr-3">Urutan</th>
                            <th className="py-2.5 pr-3">Ikon</th>
                            <th className="py-2.5 pr-3">Judul (ID / EN)</th>
                            <th className="py-2.5 pr-3">Deskripsi (ID)</th>
                            <th className="py-2.5 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {values.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="py-6 text-center text-slate-400">
                                    Belum ada Company Value.
                                </td>
                            </tr>
                        ) : (
                            values.map((item) => (
                                <tr key={item.id}>
                                    <td className="py-3 pr-3 text-slate-600">
                                        {item.sort_order ?? 0}
                                    </td>
                                    <td className="py-3 pr-3">
                                        {renderIcon(item.icon)}
                                    </td>
                                    <td className="py-3 pr-3">
                                        <div className="font-medium text-slate-900">
                                            {item.title_id}
                                        </div>
                                        <div className="text-xs text-slate-500">
                                            {item.title_en}
                                        </div>
                                    </td>
                                    <td className="max-w-xs py-3 pr-3">
                                        <div className="truncate text-slate-700">
                                            {item.description_id}
                                        </div>
                                        <div className="truncate text-xs text-slate-500">
                                            {item.description_en}
                                        </div>
                                    </td>
                                    <td className="py-3 text-right">
                                        <div className="inline-flex items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() => onEdit(item)}
                                                className="rounded p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onDelete(item.id)}
                                                className="rounded p-1.5 text-rose-600 hover:bg-rose-50"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
