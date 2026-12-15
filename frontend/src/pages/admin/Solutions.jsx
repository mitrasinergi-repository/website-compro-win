import { useEffect, useState } from "react";
import { icons, Image as ImageIcon, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "../../api/client";
import Shared_ConfirmModal from "../../components/admin/Shared_ConfirmModal";
import Solution_FormModal from "../../components/admin/Solution_FormModal";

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

export default function AdminSolutions() {
    const [solutions, setSolutions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState({ open: false, data: null });
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        let active = true;

        async function loadSolutions() {
            setLoading(true);
            try {
                const res = await apiClient.get("/admin/solutions");
                if (!active) return;
                setSolutions(Array.isArray(res?.data) ? res.data : []);
            } catch (err) {
                if (!active) return;
                toast.error(err.message || "Gagal memuat data solusi.");
            } finally {
                if (active) setLoading(false);
            }
        }

        loadSolutions();
        return () => {
            active = false;
        };
    }, []);

    async function confirmDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await apiClient.delete(`/admin/solutions/${deleteTarget.id}`);
            setSolutions((prev) => prev.filter((item) => item.id !== deleteTarget.id));
            toast.success("Solusi berhasil dihapus.");
            setDeleteTarget(null);
        } catch (err) {
            toast.error(err.message || "Gagal menghapus solusi.");
        } finally {
            setDeleting(false);
        }
    }

    const nextSortOrder =
        solutions.reduce(
            (max, item) => Math.max(max, Number(item.sort_order) || 0),
            0,
        ) + 1;

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Kelola Solusi (Solutions)
                    </h1>
                    <p className="text-sm text-slate-500">
                        Atur daftar solusi perusahaan dalam Bahasa Indonesia dan English.
                    </p>
        </div>
                <button
                    type="button"
                    onClick={() => setModal({ open: true, data: null })}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                    <Plus className="h-4 w-4" />
                    Tambah Solusi
                </button>
        </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                {loading ? (
                    <p className="py-6 text-center text-sm text-slate-500">
                        Memuat data solusi...
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="py-2.5 pr-3">Urutan</th>
                                    <th className="py-2.5 pr-3">Ikon</th>
                                    <th className="py-2.5 pr-3">Cover</th>
                                    <th className="py-2.5 pr-3">Judul (ID / EN)</th>
                                    <th className="py-2.5 pr-3">Ringkasan (ID / EN)</th>
                                    <th className="py-2.5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {solutions.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="py-8 text-center text-slate-400"
                                        >
                                            Belum ada data solusi.
                                        </td>
                                    </tr>
                                ) : (
                                    solutions.map((item) => (
                                        <tr key={item.id}>
                                            <td className="py-3 pr-3 text-slate-600">
                                                {item.sort_order ?? 0}
                                            </td>
                                            <td className="py-3 pr-3">
                                                {renderIcon(item.icon)}
                                            </td>
                                            <td className="py-3 pr-3">
                                                <div className="flex h-10 w-14 items-center justify-center overflow-hidden rounded bg-slate-100">
                                                    {item.cover_image_url ? (
                                                        <img
                                                            src={item.cover_image_url}
                                                            alt={item.title_id}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <ImageIcon className="h-4 w-4 text-slate-400" />
                                                    )}
        </div>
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
                                                    {item.short_description_id || "-"}
        </div>
                                                <div className="truncate text-xs text-slate-500">
                                                    {item.short_description_en || "-"}
        </div>
                                            </td>
                                            <td className="py-3 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setModal({
                                                                open: true,
                                                                data: item,
                                                            })
                                                        }
                                                        className="rounded p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDeleteTarget(item)
                                                        }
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
                )}
        </div>

            {modal.open && (
                <Solution_FormModal
                    initialData={modal.data}
                    defaultSortOrder={nextSortOrder}
                    onClose={() => setModal({ open: false, data: null })}
                    onSaved={(saved, isEdit) => {
                        setSolutions((prev) =>
                            isEdit
                                ? prev.map((s) => (s.id === saved.id ? saved : s))
                                : [...prev, saved],
                        );
                        setModal({ open: false, data: null });
                    }}
                />
            )}
            <Shared_ConfirmModal
                open={Boolean(deleteTarget)}
                title="Hapus Solusi"
                message={`Apakah Anda yakin ingin menghapus solusi "${deleteTarget?.title_id || ""}"?`}
                loading={deleting}
                onConfirm={confirmDelete}
                onClose={() => setDeleteTarget(null)}
            />
        </div>
    );
}
