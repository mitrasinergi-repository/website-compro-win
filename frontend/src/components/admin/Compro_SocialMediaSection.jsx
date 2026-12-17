import { Pencil, Plus, Trash2 } from "lucide-react";

export default function Compro_SocialMediaSection({ socials, onAdd, onEdit, onDelete }) {
    return (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-base font-semibold text-slate-900">
                        Social Media
                    </h2>
                    <p className="text-xs text-slate-500">
                        Tautan akun media sosial perusahaan (Instagram, LinkedIn, YouTube, dll).
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onAdd}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800"
                >
                    <Plus className="h-4 w-4" />
                    Tambah Social Media
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="py-2.5 pr-3">Urutan</th>
                            <th className="py-2.5 pr-3">Platform</th>
                            <th className="py-2.5 pr-3">URL</th>
                            <th className="py-2.5 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {socials.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="py-6 text-center text-slate-400">
                                    Belum ada tautan Social Media.
                                </td>
                            </tr>
                        ) : (
                            socials.map((item) => (
                                <tr key={item.id}>
                                    <td className="py-3 pr-3 text-slate-600">
                                        {item.sort_order ?? 0}
                                    </td>
                                    <td className="py-3 pr-3 font-medium text-slate-900">
                                        {item.platform}
                                    </td>
                                    <td className="max-w-sm truncate py-3 pr-3 text-slate-600">
                                        <a
                                            href={item.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-blue-600 hover:underline"
                                        >
                                            {item.url}
                                        </a>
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
