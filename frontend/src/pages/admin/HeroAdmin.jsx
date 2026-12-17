import { useCallback, useEffect, useState } from 'react';
import {
    ArrowRight,
    CheckCircle2,
    Edit3,
    Image as ImageIcon,
    Link2,
    Lock,
    MonitorPlay,
    Plus,
    Trash2,
    X,
    XCircle,
} from 'lucide-react';
import apiClient from '../../api/client';

const FIXED_WHITE_BTN = {
    label_id: 'Hubungi Tim Kami',
    label_en: 'Contact Our Team',
    url: '/contact',
};

const PRIMARY_PRESETS = [
    {
        label_id: 'Jelajahi Produk',
        label_en: 'Explore Products',
        url: '/products',
    },
    {
        label_id: 'Jelajahi Solusi',
        label_en: 'Explore Solutions',
        url: '/services',
    },
];

const EMPTY_FORM = {
    id: null,
    title_id: '',
    title_en: '',
    description_id: '',
    description_en: '',
    primary_btn_label_id: 'Jelajahi Produk',
    primary_btn_label_en: 'Explore Products',
    primary_btn_url: '/products',
    sort_order: 1,
    is_active: true,
    image: null,
};

const MAX_SIZE = 10 * 1024 * 1024;

function getNextOrder(items) {
    if (!Array.isArray(items) || items.length === 0) return 1;
    const maxOrder = Math.max(...items.map((item) => Number(item.sort_order) || 0));
    return maxOrder + 1;
}

function extractError(err, fallback) {
    if (err?.response?.data?.message) return err.response.data.message;
    if (err?.details) return err.details;
    if (err?.message) return err.message;
    return fallback;
}

export default function HeroAdmin() {
    const [slides, setSlides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Modal form
    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [imagePreview, setImagePreview] = useState(null);
    const [saving, setSaving] = useState(false);

    // Lightbox gambar
    const [lightboxUrl, setLightboxUrl] = useState(null);

    const loadSlides = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.get('/admin/hero/data');
            const list = Array.isArray(res) ? res : res?.data || [];
            setSlides(list);
        } catch (err) {
            setError(extractError(err, 'Gagal memuat data hero section.'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadSlides();
    }, [loadSlides]);

    const openCreateModal = () => {
        setError('');
        setSuccess('');
        setForm({
            ...EMPTY_FORM,
            sort_order: getNextOrder(slides),
        });
        setImagePreview(null);
        setModalOpen(true);
    };

    const openEditModal = (item) => {
        setError('');
        setSuccess('');
        setForm({
            id: item.id,
            title_id: item.title_id || '',
            title_en: item.title_en || '',
            description_id: item.description_id || '',
            description_en: item.description_en || '',
            primary_btn_label_id: item.primary_btn_label_id || 'Jelajahi Produk',
            primary_btn_label_en: item.primary_btn_label_en || '',
            primary_btn_url: item.primary_btn_url || '/products',
            sort_order: item.sort_order ?? 0,
            is_active: Boolean(item.is_active),
            image: null,
        });
        setImagePreview(item.image_url || null);
        setModalOpen(true);
    };

    const handlePickImage = (file) => {
        if (!file) {
            setForm((prev) => ({ ...prev, image: null }));
            return;
        }
        if (file.size > MAX_SIZE) {
            setError('Ukuran gambar maksimal 10 MB.');
            return;
        }
        setError('');
        setForm((prev) => ({ ...prev, image: file }));
        setImagePreview(URL.createObjectURL(file));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.id && !form.image) {
            setError('Pilih gambar latar belakang hero terlebih dahulu.');
            return;
        }

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const fd = new FormData();
            if (form.id) fd.append('id', String(form.id));
            fd.append('title_id', form.title_id.trim());
            fd.append('title_en', form.title_en.trim());
            fd.append('description_id', form.description_id.trim());
            fd.append('description_en', form.description_en.trim());
            fd.append('primary_btn_label_id', form.primary_btn_label_id.trim());
            fd.append('primary_btn_label_en', form.primary_btn_label_en.trim());
            fd.append('primary_btn_url', form.primary_btn_url.trim());
            fd.append('sort_order', String(form.sort_order || 0));
            fd.append('is_active', form.is_active ? '1' : '0');
            if (form.image) fd.append('image', form.image);

            const endpoint = form.id ? '/admin/hero/edit' : '/admin/hero/add';
            const res = await apiClient.post(endpoint, fd);

            setSuccess(res?.message || 'Slide hero berhasil disimpan.');
            setModalOpen(false);
            await loadSlides();
        } catch (err) {
            setError(extractError(err, 'Gagal menyimpan slide hero.'));
        } finally {
            setSaving(false);
        }
    };

    const handleToggleActive = async (item) => {
        setError('');
        setSuccess('');
        try {
            const fd = new FormData();
            fd.append('id', String(item.id));
            fd.append('title_id', item.title_id || '');
            fd.append('title_en', item.title_en || '');
            fd.append('description_id', item.description_id || '');
            fd.append('description_en', item.description_en || '');
            fd.append(
                'primary_btn_label_id',
                item.primary_btn_label_id || 'Jelajahi Produk'
            );
            fd.append('primary_btn_label_en', item.primary_btn_label_en || '');
            fd.append('primary_btn_url', item.primary_btn_url || '/products');
            fd.append('sort_order', String(item.sort_order ?? 0));
            fd.append('is_active', item.is_active ? '0' : '1');

            const res = await apiClient.post('/admin/hero/edit', fd);
            setSuccess(res?.message || 'Status slide berhasil diubah.');
            await loadSlides();
        } catch (err) {
            setError(extractError(err, 'Gagal mengubah status slide.'));
        }
    };

    const handleDelete = async (item) => {
        if (!window.confirm(`Hapus slide "${item.title_id}"?`)) return;
        setError('');
        setSuccess('');
        try {
            const res = await apiClient.post('/admin/hero/delete', {
                id: item.id,
            });
            setSuccess(res?.message || 'Slide hero berhasil dihapus.');
            await loadSlides();
        } catch (err) {
            setError(extractError(err, 'Gagal menghapus slide hero.'));
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Manajemen Hero Section
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Kelola slide banner beranda, teks tombol hijau yang
                        dinamis per slide, dan urutan tampil di website.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-800"
                >
                    <Plus className="h-4 w-4" />
                    <span>Tambah Slide</span>
                </button>
            </div>

            {/* Notifikasi */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}
            {success && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    {success}
                </div>
            )}

            {/* Info tombol tetap */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-xs">
                <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-slate-400" />
                    <span>
                        Tombol putih pada seluruh slide bersifat tetap:{' '}
                        <strong className="text-slate-800">
                            {FIXED_WHITE_BTN.label_id}
                        </strong>{' '}
                        (EN: {FIXED_WHITE_BTN.label_en}) →{' '}
                        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
                            {FIXED_WHITE_BTN.url}
                        </code>
                    </span>
                </div>
                <span className="text-slate-400">
                    Slide aktif tampil sesuai urutan.
                </span>
            </div>

            {/* Tabel Slide */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="flex items-center gap-2 border-b border-slate-200 p-4 text-sm font-semibold text-slate-700">
                    <MonitorPlay className="h-4 w-4 text-emerald-700" />
                    <span>Daftar Slide Hero ({slides.length})</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                            <tr>
                                <th className="px-4 py-3">Gambar</th>
                                <th className="px-4 py-3">Judul (ID / EN)</th>
                                <th className="px-4 py-3">Tombol Hijau</th>
                                <th className="px-4 py-3">Tombol Putih</th>
                                <th className="px-4 py-3 text-center">Urutan</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-4 py-8 text-center text-slate-400"
                                    >
                                        Memuat data slide hero...
                                    </td>
                                </tr>
                            ) : slides.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-4 py-8 text-center text-slate-400"
                                    >
                                        Belum ada slide hero. Klik &quot;Tambah
                                        Slide&quot; untuk menambahkan.
                                    </td>
                                </tr>
                            ) : (
                                slides.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="hover:bg-slate-50/70"
                                    >
                                        <td className="px-4 py-3">
                                            {item.image_url ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setLightboxUrl(
                                                            item.image_url
                                                        )
                                                    }
                                                    className="overflow-hidden rounded-lg border border-slate-200 transition hover:opacity-90"
                                                    title="Klik untuk memperbesar"
                                                >
                                                    <img
                                                        src={item.image_url}
                                                        alt={item.title_id}
                                                        className="h-14 w-28 object-cover"
                                                    />
                                                </button>
                                            ) : (
                                                <div className="flex h-14 w-28 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                                                    <ImageIcon className="h-5 w-5" />
                                                </div>
                                            )}
                                        </td>
                                        <td className="max-w-xs px-4 py-3">
                                            <div className="font-semibold text-slate-800">
                                                {item.title_id}
                                            </div>
                                            {item.title_en && (
                                                <div className="mt-0.5 text-xs text-slate-500">
                                                    {item.title_en}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-3 py-1 text-xs font-medium text-white">
                                                <span>
                                                    {item.primary_btn_label_id ||
                                                        'Jelajahi Produk'}
                                                </span>
                                                <ArrowRight className="h-3 w-3" />
                                            </span>
                                            <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                                                <Link2 className="h-3 w-3" />
                                                <span>
                                                    {item.primary_btn_url ||
                                                        '/products'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700">
                                                {FIXED_WHITE_BTN.label_id}
                                            </span>
                                            <div className="mt-1 text-[11px] text-slate-400">
                                                Tetap ({FIXED_WHITE_BTN.url})
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-center text-xs font-medium text-slate-600">
                                            {item.sort_order}
                                        </td>
                                        <td className="px-4 py-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleToggleActive(item)
                                                }
                                                title="Klik untuk mengubah status"
                                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                                                    item.is_active
                                                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                                }`}
                                            >
                                                {item.is_active ? (
                                                    <>
                                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                                        Aktif
                                                    </>
                                                ) : (
                                                    <>
                                                        <XCircle className="h-3.5 w-3.5" />
                                                        Nonaktif
                                                    </>
                                                )}
                                            </button>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditModal(item)
                                                    }
                                                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                                                    title="Edit Slide"
                                                >
                                                    <Edit3 className="h-4 w-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(item)
                                                    }
                                                    className="rounded-lg border border-red-200 p-1.5 text-red-600 transition hover:bg-red-50"
                                                    title="Hapus Slide"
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
            </div>

            {/* Modal Tambah / Edit Slide */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                            <h3 className="text-base font-bold text-slate-800">
                                {form.id
                                    ? 'Edit Slide Hero'
                                    : 'Tambah Slide Hero Baru'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Upload Gambar */}
                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">
                                    Gambar Background (JPG/PNG/WEBP, maks 10 MB){' '}
                                    {form.id ? '' : '*'}
                                </label>
                                <input
                                    type="file"
                                    required={!form.id}
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={(e) =>
                                        handlePickImage(
                                            e.target.files?.[0] || null
                                        )
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                />
                                {imagePreview && (
                                    <div className="relative mt-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
                                        <img
                                            src={imagePreview}
                                            alt="Preview Hero"
                                            className="h-44 w-full object-cover opacity-80"
                                        />
                                        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/20 to-transparent p-4">
                                            <div className="max-w-md text-sm font-bold text-white">
                                                {form.title_id ||
                                                    'Pratinjau Judul Hero'}
                                            </div>
                                            <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3.5 py-1.5 text-[11px] font-medium text-white">
                                                    <span>
                                                        {form.primary_btn_label_id ||
                                                            'Jelajahi Produk'}
                                                    </span>
                                                    <ArrowRight className="h-3 w-3" />
                                                </span>
                                                <span className="inline-flex items-center rounded-full bg-white px-3.5 py-1.5 text-[11px] font-medium text-slate-800">
                                                    {FIXED_WHITE_BTN.label_id}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Judul ID & EN */}
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Judul (ID) *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Teknologi Terintegrasi untuk Operasional yang Lebih Cerdas"
                                        value={form.title_id}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                title_id: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Judul (EN)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Integrated Technology for Smarter Operations"
                                        value={form.title_en}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                title_en: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Deskripsi ID & EN */}
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Deskripsi / Sub-judul (ID)
                                    </label>
                                    <textarea
                                        rows={3}
                                        placeholder="Menghadirkan integrasi infrastruktur digital dan teknologi cerdas..."
                                        value={form.description_id}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                description_id: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Deskripsi / Sub-judul (EN)
                                    </label>
                                    <textarea
                                        rows={3}
                                        placeholder="Delivering integrated digital infrastructure and smart technology..."
                                        value={form.description_en}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                description_en: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Pengaturan Dua Tombol CTA */}
                            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs font-bold tracking-wide text-slate-700 uppercase">
                                        Tombol Hijau (Dinamis)
                                    </span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {PRIMARY_PRESETS.map((preset) => (
                                            <button
                                                key={preset.label_id}
                                                type="button"
                                                onClick={() =>
                                                    setForm((prev) => ({
                                                        ...prev,
                                                        primary_btn_label_id:
                                                            preset.label_id,
                                                        primary_btn_label_en:
                                                            preset.label_en,
                                                        primary_btn_url:
                                                            preset.url,
                                                    }))
                                                }
                                                className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100"
                                            >
                                                Preset: {preset.label_id}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Teks Tombol Hijau (ID) *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="Jelajahi Produk"
                                            value={form.primary_btn_label_id}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    primary_btn_label_id:
                                                        e.target.value,
                                                })
                                            }
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Teks Tombol Hijau (EN)
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Explore Products"
                                            value={form.primary_btn_label_en}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    primary_btn_label_en:
                                                        e.target.value,
                                                })
                                            }
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            URL Tujuan
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="/products"
                                            value={form.primary_btn_url}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    primary_btn_url:
                                                        e.target.value,
                                                })
                                            }
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="border-t border-slate-200 pt-3">
                                    <div className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-500 uppercase">
                                        <Lock className="h-3.5 w-3.5" />
                                        <span>Tombol Putih (Tetap)</span>
                                    </div>
                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                        <input
                                            type="text"
                                            readOnly
                                            disabled
                                            value={FIXED_WHITE_BTN.label_id}
                                            className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-500"
                                        />
                                        <input
                                            type="text"
                                            readOnly
                                            disabled
                                            value={FIXED_WHITE_BTN.label_en}
                                            className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-500"
                                        />
                                        <input
                                            type="text"
                                            readOnly
                                            disabled
                                            value={FIXED_WHITE_BTN.url}
                                            className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Urutan & Status */}
                            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={form.is_active}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                is_active: e.target.checked,
                                            })
                                        }
                                        className="rounded border-slate-300 text-emerald-700"
                                    />
                                    <span>Aktifkan Slide di Beranda</span>
                                </label>

                                <div className="flex items-center gap-2">
                                    <label className="text-xs font-medium text-slate-700">
                                        Urutan:
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={form.sort_order}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                sort_order: Number(
                                                    e.target.value
                                                ),
                                            })
                                        }
                                        className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                    />
                                </div>
                            </div>

                            {/* Footer Tombol */}
                            <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
                                >
                                    {saving ? 'Menyimpan...' : 'Simpan Slide'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Lightbox Preview Gambar */}
            {lightboxUrl && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
                    onClick={() => setLightboxUrl(null)}
                >
                    <button
                        type="button"
                        onClick={() => setLightboxUrl(null)}
                        className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
                    >
                        <X className="h-6 w-6" />
                    </button>
                    <img
                        src={lightboxUrl}
                        alt="Preview Slide Hero"
                        onClick={(e) => e.stopPropagation()}
                        className="max-h-[85vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
                    />
                </div>
            )}
        </div>
    );
}