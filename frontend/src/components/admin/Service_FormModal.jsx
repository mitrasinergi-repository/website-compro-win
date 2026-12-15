import { useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "../../api/client";
import GalleryPickerModal from "./GalleryPickerModal";
import Shared_GallerySlot from "./Shared_GallerySlot";
import Shared_InputField from "./Shared_InputField";

export default function Service_FormModal({
    initialData,
    defaultSortOrder = 1,
    onClose,
    onSaved,
}) {
    const isEdit = Boolean(initialData?.id);
    const [saving, setSaving] = useState(false);
    const [galleryOpen, setGalleryOpen] = useState(false);
    const [galleryPreview, setGalleryPreview] = useState(initialData?.gallery || null);
    const [form, setForm] = useState({
        icon: initialData?.icon || "",
        sort_order: initialData?.sort_order ?? defaultSortOrder,
        gallery_id: initialData?.gallery_id ?? null,
        title_id: initialData?.title_id || "",
        title_en: initialData?.title_en || "",
        detail_id: initialData?.detail_id || "",
        detail_en: initialData?.detail_en || "",
    });

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                sort_order: Number(form.sort_order) || 0,
                gallery_id: form.gallery_id ? Number(form.gallery_id) : null,
            };
            const res = isEdit
                ? await apiClient.put(`/admin/services/${initialData.id}`, payload)
                : await apiClient.post("/admin/services", payload);
            toast.success(isEdit ? "Layanan diperbarui." : "Layanan ditambahkan.");
            onSaved(res?.data || payload, isEdit);
        } catch (err) {
            toast.error(err.message || "Gagal menyimpan layanan.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                <form
                    onSubmit={handleSubmit}
                    className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
                >
                    <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-base font-semibold text-slate-900">
                            {isEdit ? "Edit Layanan" : "Tambah Layanan"}
                        </h3>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded p-1 text-slate-500 hover:bg-slate-100"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="space-y-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-3">
                                <Shared_InputField
                                    label="Icon (Lucide)"
                                    value={form.icon}
                                    onChange={(v) => setForm((p) => ({ ...p, icon: v }))}
                                    placeholder="wrench / settings / cpu"
                                />
                                <Shared_InputField
                                    label="Urutan (Sort Order)"
                                    type="number"
                                    value={form.sort_order}
                                    onChange={(v) =>
                                        setForm((p) => ({ ...p, sort_order: v }))
                                    }
                                />
                            </div>
                            <Shared_GallerySlot
                                label="Gambar Layanan (Opsional)"
                                image={galleryPreview}
                                onPick={() => setGalleryOpen(true)}
                                onClear={() => {
                                    setForm((p) => ({ ...p, gallery_id: null }));
                                    setGalleryPreview(null);
                                }}
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
                            <div className="space-y-3">
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Indonesia (ID)
                                </p>
                                <Shared_InputField
                                    label="Nama Layanan (ID)"
                                    value={form.title_id}
                                    onChange={(v) =>
                                        setForm((p) => ({ ...p, title_id: v }))
                                    }
                                    placeholder="Instalasi Jaringan"
                                />
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Detail Layanan (ID)
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={form.detail_id}
                                        onChange={(e) =>
                                            setForm((p) => ({
                                                ...p,
                                                detail_id: e.target.value,
                                            }))
                                        }
                                        placeholder="Deskripsi lengkap layanan dalam Bahasa Indonesia"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    English (EN)
                                </p>
                                <Shared_InputField
                                    label="Service Name (EN)"
                                    value={form.title_en}
                                    onChange={(v) =>
                                        setForm((p) => ({ ...p, title_en: v }))
                                    }
                                    placeholder="Network Installation"
                                />
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Service Detail (EN)
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={form.detail_en}
                                        onChange={(e) =>
                                            setForm((p) => ({
                                                ...p,
                                                detail_en: e.target.value,
                                            }))
                                        }
                                        placeholder="Full service description in English"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>

            <GalleryPickerModal
                open={galleryOpen}
                selectedId={form.gallery_id}
                onClose={() => setGalleryOpen(false)}
                onSelect={(item) => {
                    setForm((p) => ({ ...p, gallery_id: item.id }));
                    setGalleryPreview(item);
                }}
            />
        </>
    );
}
