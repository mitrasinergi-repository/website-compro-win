import { useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "../../api/client";
import Shared_InputField from "./Shared_InputField";

const PLATFORM_OPTIONS = [
    { value: "instagram", label: "Instagram" },
    { value: "linkedin", label: "LinkedIn" },
    { value: "youtube", label: "YouTube" },
    { value: "facebook", label: "Facebook" },
    { value: "tiktok", label: "TikTok" },
    { value: "x", label: "X (Twitter)" },
    { value: "whatsapp", label: "WhatsApp" },
];

export default function Compro_SocialMediaModal({
    initialData,
    defaultSortOrder = 1,
    onClose,
    onSaved,
}) {
    const isEdit = Boolean(initialData?.id);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        platform: initialData?.platform?.toLowerCase() || "instagram",
        url: initialData?.url || "",
        sort_order: initialData?.sort_order ?? defaultSortOrder,
    });

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = { ...form, sort_order: Number(form.sort_order) || 0 };
            const res = isEdit
                ? await apiClient.put(
                      `/admin/company-social-media/${initialData.id}`,
                      payload,
                  )
                : await apiClient.post("/admin/company-social-media", payload);
            toast.success(
                isEdit ? "Social Media diperbarui." : "Social Media ditambahkan.",
            );
            onSaved(res?.data || payload, isEdit);
        } catch (err) {
            toast.error(err.message || "Gagal menyimpan Social Media.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            >
                <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-base font-semibold text-slate-900">
                        {isEdit ? "Edit Social Media" : "Tambah Social Media"}
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded p-1 text-slate-500 hover:bg-slate-100"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">
                            Platform
                        </label>
                        <select
                            value={form.platform}
                            onChange={(e) =>
                                setForm((p) => ({ ...p, platform: e.target.value }))
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                        >
                            {PLATFORM_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <Shared_InputField
                        label="URL"
                        type="url"
                        value={form.url}
                        onChange={(v) => setForm((p) => ({ ...p, url: v }))}
                        placeholder="https://instagram.com/..."
                    />
                    <Shared_InputField
                        label="Urutan (Sort Order)"
                        type="number"
                        value={form.sort_order}
                        onChange={(v) => setForm((p) => ({ ...p, sort_order: v }))}
                    />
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
