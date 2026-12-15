import { useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "../../api/client";
import Shared_InputField from "./Shared_InputField";

export default function Compro_ValueModal({
    initialData,
    defaultSortOrder = 1,
    onClose,
    onSaved,
}) {
    const isEdit = Boolean(initialData?.id);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        icon: initialData?.icon || "",
        sort_order: initialData?.sort_order ?? defaultSortOrder,
        title_id: initialData?.title_id || "",
        title_en: initialData?.title_en || "",
        description_id: initialData?.description_id || "",
        description_en: initialData?.description_en || "",
    });

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = { ...form, sort_order: Number(form.sort_order) || 0 };
            const res = isEdit
                ? await apiClient.put(`/admin/company-values/${initialData.id}`, payload)
                : await apiClient.post("/admin/company-values", payload);
            toast.success(
                isEdit ? "Company Value diperbarui." : "Company Value ditambahkan.",
            );
            onSaved(res?.data || payload, isEdit);
        } catch (err) {
            toast.error(err.message || "Gagal menyimpan Company Value.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-3xl rounded-xl bg-white p-6 shadow-xl"
            >
                <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-base font-semibold text-slate-900">
                        {isEdit ? "Edit Company Value" : "Tambah Company Value"}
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
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Shared_InputField
                            label="Icon"
                            value={form.icon}
                            onChange={(v) => setForm((p) => ({ ...p, icon: v }))}
                            placeholder="shield-check"
                        />
                        <Shared_InputField
                            label="Urutan (Sort Order)"
                            type="number"
                            value={form.sort_order}
                            onChange={(v) => setForm((p) => ({ ...p, sort_order: v }))}
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
                        {/* Kolom Indonesia */}
                        <div className="space-y-3">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Indonesia (ID)
                            </p>
                            <Shared_InputField
                                label="Judul (ID)"
                                value={form.title_id}
                                onChange={(v) => setForm((p) => ({ ...p, title_id: v }))}
                                placeholder="Integritas"
                            />
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Deskripsi (ID)
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.description_id}
                                    onChange={(e) =>
                                        setForm((p) => ({
                                            ...p,
                                            description_id: e.target.value,
                                        }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Kolom English */}
                        <div className="space-y-3">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                English (EN)
                            </p>
                            <Shared_InputField
                                label="Title (EN)"
                                value={form.title_en}
                                onChange={(v) => setForm((p) => ({ ...p, title_en: v }))}
                                placeholder="Integrity"
                            />
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Description (EN)
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.description_en}
                                    onChange={(e) =>
                                        setForm((p) => ({
                                            ...p,
                                            description_en: e.target.value,
                                        }))
                                    }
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
    );
}
