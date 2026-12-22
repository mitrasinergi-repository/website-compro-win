import { useEffect, useState } from "react";
import { Image as ImageIcon, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "../../api/client";
import HeroSlide_FormModal from "../../components/admin/HeroSlide_FormModal";
import Shared_ConfirmModal from "../../components/admin/Shared_ConfirmModal";

export default function HeroAdmin() {
    const [slides, setSlides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState({ open: false, data: null });
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        let active = true;

        async function loadSlides() {
            setLoading(true);
            try {
                const res = await apiClient.get("/admin/hero-slides");
                if (!active) return;
                setSlides(Array.isArray(res?.data) ? res.data : []);
            } catch (err) {
                if (!active) return;
                toast.error(err.message || "Gagal memuat data slide Hero.");
            } finally {
                if (active) setLoading(false);
            }
        }

        loadSlides();
        return () => {
            active = false;
        };
    }, []);

    async function confirmDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await apiClient.delete(`/admin/hero-slides/${deleteTarget.id}`);
            setSlides((prev) =>
                prev.filter((item) => item.id !== deleteTarget.id),
            );
            toast.success("Slide Hero berhasil dihapus.");
            setDeleteTarget(null);
        } catch (err) {
            toast.error(err.message || "Gagal menghapus slide Hero.");
        } finally {
            setDeleting(false);
        }
    }

    const nextSortOrder =
        slides.reduce(
            (max, item) => Math.max(max, Number(item.sort_order) || 0),
            0,
        ) + 1;

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Kelola Hero Section (Carousel Beranda)
                    </h1>
                    <p className="text-sm text-slate-500">
                        Atur slide carousel halaman utama, termasuk gambar latar, judul, teks tombol, dan URL tujuan dalam 2 bahasa. Jika belum ada slide aktif, halaman Beranda otomatis menampilkan slide dummy bawaan.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setModal({ open: true, data: null })}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                    <Plus className="h-4 w-4" />
                    Tambah Slide
                </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                {loading ? (
                    <p className="py-6 text-center text-sm text-slate-500">
                        Memuat data slide Hero...
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="py-2.5 pr-3">Urutan</th>
                                    <th className="py-2.5 pr-3">Gambar</th>
                                    <th className="py-2.5 pr-3">Judul (ID / EN)</th>
                                    <th className="py-2.5 pr-3">Tombol 1 & Tujuan</th>
                                    <th className="py-2.5 pr-3">Tombol 2 & Tujuan</th>
                                    <th className="py-2.5 pr-3">Status</th>
                                    <th className="py-2.5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {slides.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="py-8 text-center text-slate-400"
                                        >
                                            Belum ada slide Hero di database (saat ini halaman Beranda menggunakan slide dummy). Klik &ldquo;Tambah Slide&rdquo; untuk mulai mengatur konten sendiri.
                                        </td>
                                    </tr>
                                ) : (
                                    slides.map((item) => (
                                        <tr key={item.id}>
                                            <td className="py-3 pr-3 text-slate-600">
                                                {item.sort_order ?? 0}
                                            </td>
                                            <td className="py-3 pr-3">
                                                <div className="flex h-12 w-20 items-center justify-center overflow-hidden rounded bg-slate-100">
                                                    {item.image_url ? (
                                                        <img
                                                            src={item.image_url}
                                                            alt={item.title_id}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <ImageIcon className="h-4 w-4 text-slate-400" />
                                                    )}
                                                </div>
                                            </td>
                                            <td className="max-w-xs py-3 pr-3">
                                                <div className="truncate font-medium text-slate-900">
                                                    {item.title_id}
                                                </div>
                                                <div className="truncate text-xs text-slate-500">
                                                    {item.title_en}
                                                </div>
                                            </td>
                                            <td className="py-3 pr-3">
                                                <div className="text-xs font-medium text-emerald-700">
                                                    {item.primary_button_text_id || "-"}
                                                </div>
                                                <div className="font-mono text-[11px] text-slate-500">
                                                    {item.primary_button_url || "-"}
                                                </div>
                                            </td>
                                            <td className="py-3 pr-3">
                                                <div className="text-xs font-medium text-slate-700">
                                                    {item.secondary_button_text_id || "-"}
                                                </div>
                                                <div className="font-mono text-[11px] text-slate-500">
                                                    {item.secondary_button_url || "-"}
                                                </div>
                                            </td>
                                            <td className="py-3 pr-3">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                        item.is_active
                                                            ? "bg-emerald-50 text-emerald-700"
                                                            : "bg-slate-100 text-slate-500"
                                                    }`}
                                                >
                                                    {item.is_active
                                                        ? "Aktif"
                                                        : "Nonaktif"}
                                                </span>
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
                <HeroSlide_FormModal
                    initialData={modal.data}
                    defaultSortOrder={nextSortOrder}
                    onClose={() => setModal({ open: false, data: null })}
                    onSaved={(saved, isEdit) => {
                        setSlides((prev) => {
                            const next = isEdit
                                ? prev.map((s) =>
                                      s.id === saved.id ? saved : s,
                                  )
                                : [...prev, saved];
                            return [...next].sort(
                                (a, b) =>
                                    (Number(a.sort_order) || 0) -
                                    (Number(b.sort_order) || 0),
                            );
                        });
                        setModal({ open: false, data: null });
                    }}
                />
            )}

            <Shared_ConfirmModal
                open={Boolean(deleteTarget)}
                title="Hapus Slide Hero"
                message={`Apakah Anda yakin ingin menghapus slide "${deleteTarget?.title_id || ""}"?`}
                loading={deleting}
                onConfirm={confirmDelete}
                onClose={() => setDeleteTarget(null)}
            />
        </div>
    );
}
