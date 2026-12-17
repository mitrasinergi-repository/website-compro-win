import { useState } from "react";
import { Image as ImageIcon, X } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "../../api/client";
import RichTextEditor from "./RichTextEditor";
import Shared_InputField from "./Shared_InputField";

export default function Solution_FormModal({
    initialData,
    defaultSortOrder = 1,
    onClose,
    onSaved,
}) {
    const isEdit = Boolean(initialData?.id);
    const [saving, setSaving] = useState(false);
    const [coverFile, setCoverFile] = useState(null);
    const [coverPreview, setCoverPreview] = useState(
        initialData?.cover_image_url || "",
    );
    const [form, setForm] = useState({
        icon: initialData?.icon || "",
        sort_order: initialData?.sort_order ?? defaultSortOrder,
        title_id: initialData?.title_id || "",
        title_en: initialData?.title_en || "",
        short_description_id: initialData?.short_description_id || "",
        short_description_en: initialData?.short_description_en || "",
        full_description_id: initialData?.full_description_id || "",
        full_description_en: initialData?.full_description_en || "",
    });

    function handleFileChange(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        setCoverFile(file);
        setCoverPreview(URL.createObjectURL(file));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (!isEdit && !coverFile) {
            toast.error("Cover image wajib diunggah.");
            return;
        }

        setSaving(true);
        try {
            const formData = new FormData();
            formData.append("icon", form.icon);
            formData.append("sort_order", String(Number(form.sort_order) || 0));
            formData.append("title_id", form.title_id);
            formData.append("title_en", form.title_en);
            formData.append("short_description_id", form.short_description_id);
            formData.append("short_description_en", form.short_description_en);
            formData.append("full_description_id", form.full_description_id);
            formData.append("full_description_en", form.full_description_en);
            if (coverFile) {
                formData.append("cover_image", coverFile);
            }
            if (isEdit) {
                formData.append("_method", "PUT");
            }

            const res = isEdit
                ? await apiClient.post(`/admin/solutions/${initialData.id}`, formData)
                : await apiClient.post("/admin/solutions", formData);

            toast.success(isEdit ? "Solusi diperbarui." : "Solusi ditambahkan.");
            onSaved(res?.data || initialData, isEdit);
        } catch (err) {
            toast.error(err.message || "Gagal menyimpan solusi.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <form
                onSubmit={handleSubmit}
                className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
            >
                <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-base font-semibold text-slate-900">
                        {isEdit ? "Edit Solusi" : "Tambah Solusi"}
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
                                placeholder="lightbulb / layers / shield-check"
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

                        <div className="rounded-lg border border-slate-200 p-3">
                            <label className="mb-2 block text-xs font-medium text-slate-700">
                                Cover Image {isEdit ? "(Opsional)" : "(Wajib)"}
                            </label>
                            <div className="mb-2 flex aspect-video items-center justify-center overflow-hidden rounded-md bg-slate-100">
                                {coverPreview ? (
                                    <img
                                        src={coverPreview}
                                        alt="Cover preview"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <ImageIcon className="h-6 w-6 text-slate-400" />
                                )}
                            </div>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleFileChange}
                                className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border file:border-slate-300 file:bg-white file:px-2.5 file:py-1.5 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-50"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
                        <div className="space-y-3">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Indonesia (ID)
                            </p>
                            <Shared_InputField
                                label="Judul Solusi (ID)"
                                value={form.title_id}
                                onChange={(v) => setForm((p) => ({ ...p, title_id: v }))}
                                placeholder="Otomasi Industri"
                            />
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Deskripsi Singkat (ID)
                                </label>
                                <textarea
                                    rows={2}
                                    value={form.short_description_id}
                                    onChange={(e) =>
                                        setForm((p) => ({
                                            ...p,
                                            short_description_id: e.target.value,
                                        }))
                                    }
                                    placeholder="Ringkasan singkat solusi (ID)"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Deskripsi Lengkap (ID)
                                </label>
                                <RichTextEditor
                                    value={form.full_description_id}
                                    onChange={(v) =>
                                        setForm((p) => ({
                                            ...p,
                                            full_description_id: v,
                                        }))
                                    }
                                    placeholder="Penjelasan lengkap solusi (ID)"
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                English (EN)
                            </p>
                            <Shared_InputField
                                label="Solution Title (EN)"
                                value={form.title_en}
                                onChange={(v) => setForm((p) => ({ ...p, title_en: v }))}
                                placeholder="Industrial Automation"
                            />
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Short Description (EN)
                                </label>
                                <textarea
                                    rows={2}
                                    value={form.short_description_en}
                                    onChange={(e) =>
                                        setForm((p) => ({
                                            ...p,
                                            short_description_en: e.target.value,
                                        }))
                                    }
                                    placeholder="Short summary (EN)"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Full Description (EN)
                                </label>
                                <RichTextEditor
                                    value={form.full_description_en}
                                    onChange={(v) =>
                                        setForm((p) => ({
                                            ...p,
                                            full_description_en: v,
                                        }))
                                    }
                                    placeholder="Full description (EN)"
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
    );
}
