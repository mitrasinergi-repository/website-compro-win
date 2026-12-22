import { useEffect, useState } from "react";
import { Image as ImageIcon, X } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "../../api/client";
import Shared_InputField from "./Shared_InputField";

const PRESET_PRIMARY_TARGETS = [
    { label: "Halaman Semua Produk (/products)", value: "/products" },
    { label: "Halaman Proyek (/projects)", value: "/projects" },
    { label: "Halaman Tentang Kami (/about)", value: "/about" },
    { label: "Halaman Galeri (/gallery)", value: "/gallery" },
    { label: "Halaman Hubungi Kami (/contact)", value: "/contact" },
];

export default function HeroSlide_FormModal({
    initialData,
    defaultSortOrder = 1,
    onClose,
    onSaved,
}) {
    const isEdit = Boolean(initialData?.id);
    const [saving, setSaving] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(
        initialData?.image_url || "",
    );
    const [solutions, setSolutions] = useState([]);

    const [form, setForm] = useState({
        sort_order: initialData?.sort_order ?? defaultSortOrder,
        is_active: initialData?.is_active ?? true,
        title_id: initialData?.title_id || "",
        title_en: initialData?.title_en || "",
        subtitle_id: initialData?.subtitle_id || "",
        subtitle_en: initialData?.subtitle_en || "",
        primary_button_text_id:
            initialData?.primary_button_text_id ?? "Jelajahi Produk",
        primary_button_text_en:
            initialData?.primary_button_text_en ?? "Explore Products",
        primary_button_url: initialData?.primary_button_url ?? "/products",
        secondary_button_text_id:
            initialData?.secondary_button_text_id ?? "Hubungi Tim Kami",
        secondary_button_text_en:
            initialData?.secondary_button_text_en ?? "Contact Our Team",
        secondary_button_url: initialData?.secondary_button_url ?? "/contact",
    });

    useEffect(() => {
        let active = true;
        apiClient
            .get("/public/solutions")
            .then((res) => {
                if (!active) return;
                if (Array.isArray(res?.data)) {
                    setSolutions(res.data);
                }
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, []);

    function handleFileChange(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (!isEdit && !imageFile) {
            toast.error("Gambar background slide wajib diunggah.");
            return;
        }
        if (!form.title_id.trim() || !form.title_en.trim()) {
            toast.error("Judul slide (ID & EN) wajib diisi.");
            return;
        }

        setSaving(true);
        try {
            const fd = new FormData();
            fd.append("sort_order", String(Number(form.sort_order) || 0));
            fd.append("is_active", form.is_active ? "1" : "0");
            fd.append("title_id", form.title_id.trim());
            fd.append("title_en", form.title_en.trim());
            fd.append("subtitle_id", form.subtitle_id.trim());
            fd.append("subtitle_en", form.subtitle_en.trim());
            fd.append(
                "primary_button_text_id",
                form.primary_button_text_id.trim(),
            );
            fd.append(
                "primary_button_text_en",
                form.primary_button_text_en.trim(),
            );
            fd.append("primary_button_url", form.primary_button_url.trim());
            fd.append(
                "secondary_button_text_id",
                form.secondary_button_text_id.trim(),
            );
            fd.append(
                "secondary_button_text_en",
                form.secondary_button_text_en.trim(),
            );
            fd.append("secondary_button_url", form.secondary_button_url.trim());

            if (imageFile) {
                fd.append("image", imageFile);
            }
            if (isEdit) {
                fd.append("_method", "PUT");
            }

            const res = isEdit
                ? await apiClient.post(
                      `/admin/hero-slides/${initialData.id}`,
                      fd,
                  )
                : await apiClient.post("/admin/hero-slides", fd);

            toast.success(
                isEdit
                    ? "Slide Hero berhasil diperbarui."
                    : "Slide Hero berhasil ditambahkan.",
            );
            onSaved(res?.data || initialData, isEdit);
        } catch (err) {
            toast.error(err.message || "Gagal menyimpan slide Hero.");
        } finally {
            setSaving(false);
        }
    }

    const quickUrlOptions = [
        ...PRESET_PRIMARY_TARGETS,
        ...solutions.map((s) => ({
            label: `Solusi: ${s.title_id || s.title_en} (/solutions/${s.id})`,
            value: `/solutions/${s.id}`,
        })),
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <form
                onSubmit={handleSubmit}
                className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
            >
                <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-base font-semibold text-slate-900">
                        {isEdit ? "Edit Slide Hero" : "Tambah Slide Hero"}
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
                    {/* Pengaturan Umum & Gambar */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-3">
                            <Shared_InputField
                                label="Urutan Tampil (Sort Order)"
                                type="number"
                                value={form.sort_order}
                                onChange={(v) =>
                                    setForm((p) => ({ ...p, sort_order: v }))
                                }
                            />

                            <div className="pt-1">
                                <label className="inline-flex cursor-pointer items-center gap-2.5">
                                    <input
                                        type="checkbox"
                                        checked={Boolean(form.is_active)}
                                        onChange={(e) =>
                                            setForm((p) => ({
                                                ...p,
                                                is_active: e.target.checked,
                                            }))
                                        }
                                        className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
                                    />
                                    <span className="text-sm font-medium text-slate-700">
                                        Tampilkan slide ini di Beranda (Aktif)
                                    </span>
                                </label>
                            </div>
                        </div>

                        <div className="rounded-lg border border-slate-200 p-3">
                            <label className="mb-2 block text-xs font-medium text-slate-700">
                                Gambar Background Hero{" "}
                                {isEdit ? "(Opsional jika tidak diganti)" : "(Wajib)"}
                            </label>
                            <div className="mb-2 flex aspect-video items-center justify-center overflow-hidden rounded-md bg-slate-100">
                                {imagePreview ? (
                                    <img
                                        src={imagePreview}
                                        alt="Hero preview"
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

                    {/* Judul & Deskripsi (ID & EN) */}
                    <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
                        <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Konten Indonesia (ID)
                            </p>
                            <Shared_InputField
                                label="Judul Utama (ID) *"
                                value={form.title_id}
                                onChange={(v) =>
                                    setForm((p) => ({ ...p, title_id: v }))
                                }
                                placeholder="Teknologi Terintegrasi untuk Operasional yang Lebih Cerdas"
                            />
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Subjudul / Deskripsi (ID)
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.subtitle_id}
                                    onChange={(e) =>
                                        setForm((p) => ({
                                            ...p,
                                            subtitle_id: e.target.value,
                                        }))
                                    }
                                    placeholder="Menghadirkan integrasi infrastruktur digital dan teknologi cerdas..."
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                English Content (EN)
                            </p>
                            <Shared_InputField
                                label="Main Title (EN) *"
                                value={form.title_en}
                                onChange={(v) =>
                                    setForm((p) => ({ ...p, title_en: v }))
                                }
                                placeholder="Integrated Technology for Smarter Operations"
                            />
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Subtitle / Description (EN)
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.subtitle_en}
                                    onChange={(e) =>
                                        setForm((p) => ({
                                            ...p,
                                            subtitle_en: e.target.value,
                                        }))
                                    }
                                    placeholder="Delivering digital infrastructure integration and smart technology..."
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Pengaturan 2 Tombol CTA */}
                    <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
                        {/* Tombol Utama (Hijau) */}
                        <div className="space-y-3 rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-3.5">
                            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                                Tombol 1 — Utama (Solusi / Produk)
                            </p>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <Shared_InputField
                                    label="Teks Tombol (ID)"
                                    value={form.primary_button_text_id}
                                    onChange={(v) =>
                                        setForm((p) => ({
                                            ...p,
                                            primary_button_text_id: v,
                                        }))
                                    }
                                    placeholder="Jelajahi Produk"
                                />
                                <Shared_InputField
                                    label="Button Text (EN)"
                                    value={form.primary_button_text_en}
                                    onChange={(v) =>
                                        setForm((p) => ({
                                            ...p,
                                            primary_button_text_en: v,
                                        }))
                                    }
                                    placeholder="Explore Products"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-600">
                                    Pilih Cepat Tujuan Halaman (Produk / Solusi)
                                </label>
                                <select
                                    value={
                                        quickUrlOptions.some(
                                            (opt) =>
                                                opt.value ===
                                                form.primary_button_url,
                                        )
                                            ? form.primary_button_url
                                            : ""
                                    }
                                    onChange={(e) => {
                                        if (e.target.value) {
                                            setForm((p) => ({
                                                ...p,
                                                primary_button_url:
                                                    e.target.value,
                                            }));
                                        }
                                    }}
                                    className="mb-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-500 focus:outline-none"
                                >
                                    <option value="">
                                        -- Pilih halaman tujuan atau ketik manual di bawah --
                                    </option>
                                    {quickUrlOptions.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                                <Shared_InputField
                                    label="URL Tujuan Tombol 1"
                                    value={form.primary_button_url}
                                    onChange={(v) =>
                                        setForm((p) => ({
                                            ...p,
                                            primary_button_url: v,
                                        }))
                                    }
                                    placeholder="/products atau /solutions/1"
                                />
                            </div>
                        </div>

                        {/* Tombol Kedua (Putih) */}
                        <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3.5">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                                Tombol 2 — Sekunder (Kontak)
                            </p>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <Shared_InputField
                                    label="Teks Tombol (ID)"
                                    value={form.secondary_button_text_id}
                                    onChange={(v) =>
                                        setForm((p) => ({
                                            ...p,
                                            secondary_button_text_id: v,
                                        }))
                                    }
                                    placeholder="Hubungi Tim Kami"
                                />
                                <Shared_InputField
                                    label="Button Text (EN)"
                                    value={form.secondary_button_text_en}
                                    onChange={(v) =>
                                        setForm((p) => ({
                                            ...p,
                                            secondary_button_text_en: v,
                                        }))
                                    }
                                    placeholder="Contact Our Team"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-600">
                                    Pilih Cepat Tujuan Halaman
                                </label>
                                <select
                                    value={
                                        quickUrlOptions.some(
                                            (opt) =>
                                                opt.value ===
                                                form.secondary_button_url,
                                        )
                                            ? form.secondary_button_url
                                            : ""
                                    }
                                    onChange={(e) => {
                                        if (e.target.value) {
                                            setForm((p) => ({
                                                ...p,
                                                secondary_button_url:
                                                    e.target.value,
                                            }));
                                        }
                                    }}
                                    className="mb-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 focus:border-slate-500 focus:outline-none"
                                >
                                    <option value="">
                                        -- Pilih halaman tujuan atau ketik manual di bawah --
                                    </option>
                                    {quickUrlOptions.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                                <Shared_InputField
                                    label="URL Tujuan Tombol 2"
                                    value={form.secondary_button_url}
                                    onChange={(v) =>
                                        setForm((p) => ({
                                            ...p,
                                            secondary_button_url: v,
                                        }))
                                    }
                                    placeholder="/contact"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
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
                        {saving ? "Menyimpan..." : "Simpan Slide"}
                    </button>
                </div>
            </form>
        </div>
    );
}
