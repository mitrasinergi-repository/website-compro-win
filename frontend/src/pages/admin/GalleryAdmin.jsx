import { useCallback, useEffect, useMemo, useState } from 'react';
import apiClient from '../../api/client';

function getNextOrder(items) {
    if (!Array.isArray(items) || items.length === 0) return 1;
    const maxOrder = Math.max(...items.map((item) => Number(item.sort_order) || 0));
    return maxOrder + 1;
}

export default function GalleryAdmin() {
    // Data utama
    const [galleries, setGalleries] = useState([]);
    const [categories, setCategories] = useState([]);
    const [placements, setPlacements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');

    // Section Header Halaman Galeri (Bilingual ID/EN)
    const [section, setSection] = useState({
        title_id: '',
        title_en: '',
        description_id: '',
        description_en: '',
    });
    const [sectionSaving, setSectionSaving] = useState(false);
    const [sectionMsg, setSectionMsg] = useState('');
    const [showSectionBox, setShowSectionBox] = useState(false);

    // Filter
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [placementFilter, setPlacementFilter] = useState('');

    // Form Modal Galeri
    const [form, setForm] = useState(null);
    const [previewNewUrl, setPreviewNewUrl] = useState(null);

    // Modal Kelola Kategori
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [catName, setCatName] = useState('');
    const [catNameEn, setCatNameEn] = useState('');
    const [catOrder, setCatOrder] = useState('1');
    const [editingCatId, setEditingCatId] = useState(null);
    const [catSaving, setCatSaving] = useState(false);
    const [catError, setCatError] = useState('');

    // Modal Kelola Penempatan
    const [showPlacementModal, setShowPlacementModal] = useState(false);
    const [placeName, setPlaceName] = useState('');
    const [placeOrder, setPlaceOrder] = useState('1');
    const [editingPlaceId, setEditingPlaceId] = useState(null);
    const [placeSaving, setPlaceSaving] = useState(false);
    const [placeError, setPlaceError] = useState('');

    // Lightbox Preview
    const [previewImage, setPreviewImage] = useState(null);

    const load = useCallback(async () => {
        try {
            setLoading(true);
            const [galRes, catRes, placeRes, secRes] = await Promise.all([
                apiClient.get('/admin/gallery/gallery_upload/get_gallery'),
                apiClient.get('/admin/gallery/gallery_upload/categories'),
                apiClient.get('/admin/gallery/gallery_upload/placements'),
                apiClient.get('/admin/gallery/gallery_upload/section').catch(() => null),
            ]);

            const galList = Array.isArray(galRes) ? galRes : galRes?.data || [];
            const catList = Array.isArray(catRes) ? catRes : catRes?.data || [];
            const placeList = Array.isArray(placeRes) ? placeRes : placeRes?.data || [];

            setGalleries(galList);
            setCategories(catList);
            setPlacements(placeList);
            setCatOrder(String(getNextOrder(catList)));
            setPlaceOrder(String(getNextOrder(placeList)));

            if (secRes) {
                setSection({
                    title_id: secRes.title_id ?? '',
                    title_en: secRes.title_en ?? '',
                    description_id: secRes.description_id ?? '',
                    description_en: secRes.description_en ?? '',
                });
            }
            setLoadError('');
        } catch (err) {
            setLoadError(err?.message || 'Gagal memuat data galeri.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return galleries.filter((g) => {
            const matchesSearch =
                !q ||
                (g.title_id ?? '').toLowerCase().includes(q) ||
                (g.title_en ?? '').toLowerCase().includes(q) ||
                (g.description_id ?? '').toLowerCase().includes(q) ||
                (g.description_en ?? '').toLowerCase().includes(q) ||
                (g.category?.name ?? '').toLowerCase().includes(q) ||
                (g.category?.name_en ?? '').toLowerCase().includes(q) ||
                (g.placement?.name ?? '').toLowerCase().includes(q);

            const matchesCat = !categoryFilter || String(g.category_id) === categoryFilter;
            const matchesPlace = !placementFilter || String(g.placement_id) === placementFilter;
            return matchesSearch && matchesCat && matchesPlace;
        });
    }, [galleries, search, categoryFilter, placementFilter]);

    /* ── Section Header Submit ─────────────────────────────────────── */
    async function handleSaveSection(e) {
        e.preventDefault();
        setSectionSaving(true);
        setSectionMsg('');
        try {
            await apiClient.post('/admin/gallery/gallery_upload/update_section', section);
            setSectionMsg('Teks halaman galeri berhasil disimpan.');
        } catch (err) {
            setSectionMsg(err?.message || 'Gagal menyimpan teks halaman.');
        } finally {
            setSectionSaving(false);
        }
    }

    /* ── Form Galeri Handlers ──────────────────────────────────────── */
    function openAdd() {
        setPreviewNewUrl(null);
        setForm({
            id: null,
            title_id: '',
            title_en: '',
            description_id: '',
            description_en: '',
            category_id: categories[0] ? String(categories[0].id) : '',
            placement_id: placements[0] ? String(placements[0].id) : '',
            sort_order: String(getNextOrder(galleries)),
            imageFile: null,
            currentImageUrl: null,
            saving: false,
            error: '',
        });
    }

    function openEdit(g) {
        setPreviewNewUrl(null);
        setForm({
            id: g.id,
            title_id: g.title_id ?? '',
            title_en: g.title_en ?? '',
            description_id: g.description_id ?? '',
            description_en: g.description_en ?? '',
            category_id: g.category_id ? String(g.category_id) : '',
            placement_id: g.placement_id ? String(g.placement_id) : '',
            sort_order: String(g.sort_order ?? 0),
            imageFile: null,
            currentImageUrl: g.image_url,
            saving: false,
            error: '',
        });
    }

    function handleFileChange(e) {
        const file = e.target.files?.[0] ?? null;
        setForm((prev) => (prev ? { ...prev, imageFile: file, error: '' } : null));
        if (file) {
            setPreviewNewUrl(URL.createObjectURL(file));
        } else {
            setPreviewNewUrl(null);
        }
    }

    async function handleSubmitGallery(e) {
        e.preventDefault();
        if (!form) return;

        if (form.id === null && !form.imageFile) {
            setForm({ ...form, error: 'Pilih file gambar terlebih dahulu.' });
            return;
        }

        setForm({ ...form, saving: true, error: '' });

        const fd = new FormData();
        if (form.id !== null) fd.append('id', String(form.id));
        if (form.title_id.trim()) fd.append('title_id', form.title_id.trim());
        if (form.title_en.trim()) fd.append('title_en', form.title_en.trim());
        fd.append('description_id', form.description_id.trim());
        fd.append('description_en', form.description_en.trim());
        if (form.category_id) fd.append('category_id', form.category_id);
        if (form.placement_id) fd.append('placement_id', form.placement_id);
        if (form.sort_order !== '') fd.append('sort_order', form.sort_order);
        if (form.imageFile) fd.append('image', form.imageFile);

        try {
            const url =
                form.id === null
                    ? '/admin/gallery/gallery_upload/add'
                    : '/admin/gallery/gallery_upload/edit';
            await apiClient.post(url, fd);
            setForm(null);
            setPreviewNewUrl(null);
            await load();
        } catch (err) {
            setForm({
                ...form,
                saving: false,
                error: err?.message || 'Gagal menyimpan gambar.',
            });
        }
    }

    async function handleDeleteGallery(id) {
        if (!window.confirm('Hapus foto ini secara permanen untuk versi Indonesia & English?')) return;
        try {
            await apiClient.post('/admin/gallery/gallery_upload/delete', { id });
            await load();
        } catch (err) {
            window.alert(err?.message || 'Gagal menghapus gambar.');
        }
    }

    /* ── Kategori Modal Handlers ───────────────────────────────────── */
    async function handleSaveCategory(e) {
        e.preventDefault();
        if (!catName.trim()) return;
        setCatSaving(true);
        setCatError('');
        try {
            const payload = {
                name: catName.trim(),
                name_en: catNameEn.trim() || null,
                sort_order: Number(catOrder) || 0,
            };
            if (editingCatId === null) {
                await apiClient.post('/admin/gallery_category/add', payload);
            } else {
                await apiClient.post('/admin/gallery_category/edit', {
                    id: editingCatId,
                    ...payload,
                });
            }
            setCatName('');
            setCatNameEn('');
            setEditingCatId(null);
            await load();
        } catch (err) {
            setCatError(err?.message || 'Gagal menyimpan kategori.');
        } finally {
            setCatSaving(false);
        }
    }

    function startEditCategory(cat) {
        setEditingCatId(cat.id);
        setCatName(cat.name);
        setCatNameEn(cat.name_en ?? '');
        setCatOrder(String(cat.sort_order ?? 0));
        setCatError('');
    }

    function resetCategoryForm() {
        setEditingCatId(null);
        setCatName('');
        setCatNameEn('');
        setCatOrder(String(getNextOrder(categories)));
        setCatError('');
    }

    async function handleDeleteCategory(id) {
        if (!window.confirm('Hapus kategori galeri ini?')) return;
        try {
            await apiClient.post('/admin/gallery_category/delete', { id });
            await load();
        } catch (err) {
            setCatError(err?.message || 'Kategori masih digunakan.');
        }
    }

    /* ── Penempatan Modal Handlers ─────────────────────────────────── */
    async function handleSavePlacement(e) {
        e.preventDefault();
        if (!placeName.trim()) return;
        setPlaceSaving(true);
        setPlaceError('');
        try {
            const payload = {
                name: placeName.trim(),
                sort_order: Number(placeOrder) || 0,
            };
            if (editingPlaceId === null) {
                await apiClient.post('/admin/gallery_placement/add', payload);
            } else {
                await apiClient.post('/admin/gallery_placement/edit', {
                    id: editingPlaceId,
                    ...payload,
                });
            }
            setPlaceName('');
            setEditingPlaceId(null);
            await load();
        } catch (err) {
            setPlaceError(err?.message || 'Gagal menyimpan penempatan.');
        } finally {
            setPlaceSaving(false);
        }
    }

    function startEditPlacement(p) {
        setEditingPlaceId(p.id);
        setPlaceName(p.name);
        setPlaceOrder(String(p.sort_order ?? 0));
        setPlaceError('');
    }

    function resetPlacementForm() {
        setEditingPlaceId(null);
        setPlaceName('');
        setPlaceOrder(String(getNextOrder(placements)));
        setPlaceError('');
    }

    async function handleDeletePlacement(id) {
        if (!window.confirm('Hapus penempatan galeri ini?')) return;
        try {
            await apiClient.post('/admin/gallery_placement/delete', { id });
            await load();
        } catch (err) {
            setPlaceError(err?.message || 'Penempatan masih digunakan.');
        }
    }

    return (
        <div className="space-y-6">
            {/* Header & Aksi Utama */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Manajemen Galeri</h1>
                    <p className="text-sm text-slate-500">
                        Kelola dokumentasi foto, kategori, penempatan tampilan, dan teks header halaman galeri (ID & EN).
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setShowSectionBox((prev) => !prev)}
                        className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                        {showSectionBox ? 'Tutup Teks Halaman' : 'Teks Halaman Galeri'}
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            resetCategoryForm();
                            setShowCategoryModal(true);
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                        Kelola Kategori ({categories.length})
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            resetPlacementForm();
                            setShowPlacementModal(true);
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                        Kelola Penempatan ({placements.length})
                    </button>

                    <button
                        type="button"
                        onClick={openAdd}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
                    >
                        + Tambah Foto
                    </button>
                </div>
            </div>

            {/* Card Pengaturan Teks Header Halaman Galeri (Acuan MSA) */}
            {showSectionBox && (
                <form
                    onSubmit={handleSaveSection}
                    className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <h2 className="text-base font-semibold text-slate-800">
                            Teks Header Halaman Galeri (Bilingual)
                        </h2>
                        {sectionMsg && (
                            <span className="text-xs font-medium text-emerald-600">{sectionMsg}</span>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                Bahasa Indonesia (ID)
                            </p>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">
                                    Judul Halaman (ID) *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={section.title_id}
                                    onChange={(e) => setSection({ ...section, title_id: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">
                                    Deskripsi Halaman (ID)
                                </label>
                                <textarea
                                    rows={2}
                                    value={section.description_id}
                                    onChange={(e) =>
                                        setSection({ ...section, description_id: e.target.value })
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                English (EN)
                            </p>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">
                                    Page Title (EN)
                                </label>
                                <input
                                    type="text"
                                    value={section.title_en}
                                    onChange={(e) => setSection({ ...section, title_en: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">
                                    Page Description (EN)
                                </label>
                                <textarea
                                    rows={2}
                                    value={section.description_en}
                                    onChange={(e) =>
                                        setSection({ ...section, description_en: e.target.value })
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={sectionSaving}
                            className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900 disabled:opacity-50"
                        >
                            {sectionSaving ? 'Menyimpan...' : 'Simpan Teks Halaman'}
                        </button>
                    </div>
                </form>
            )}

            {/* Toolbar Filter: Pencarian, Kategori & Penempatan */}
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-12">
                <div className="md:col-span-5">
                    <input
                        type="text"
                        placeholder="Cari judul, deskripsi, kategori, atau penempatan..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                </div>
                <div className="md:col-span-3">
                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    >
                        <option value="">Semua Kategori</option>
                        {categories.map((c) => (
                            <option key={c.id} value={String(c.id)}>
                                {c.name} {c.name_en ? `(${c.name_en})` : ''}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="md:col-span-3">
                    <select
                        value={placementFilter}
                        onChange={(e) => setPlacementFilter(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    >
                        <option value="">Semua Penempatan</option>
                        {placements.map((p) => (
                            <option key={p.id} value={String(p.id)}>
                                {p.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="flex items-center justify-end md:col-span-1">
                    <span className="text-xs font-medium text-slate-500">{filtered.length} foto</span>
                </div>
            </div>

            {/* Konten Grid Galeri */}
            {loading ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                    Memuat data galeri...
                </div>
            ) : loadError ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {loadError}
                </div>
            ) : filtered.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                    Belum ada foto galeri yang sesuai filter.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filtered.map((item) => (
                        <div
                            key={item.id}
                            className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                        >
                            {/* Thumbnail */}
                            <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                                {item.image_url ? (
                                    <img
                                        src={item.image_url}
                                        alt={item.title_id || 'Galeri'}
                                        onClick={() => setPreviewImage(item.image_url)}
                                        className="h-full w-full cursor-zoom-in object-cover transition duration-300 group-hover:scale-105"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center text-xs text-slate-400">
                                        Tidak ada gambar
                                    </div>
                                )}
                                <span className="absolute left-2.5 top-2.5 rounded-md bg-slate-900/75 px-2 py-0.5 text-xs font-semibold text-white">
                                    #{item.sort_order}
                                </span>
                            </div>

                            {/* Info Kartu */}
                            <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
                                <div className="space-y-1.5">
                                    <div className="flex flex-wrap gap-1.5">
                                        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                                            {item.category?.name || 'Tanpa Kategori'}
                                        </span>
                                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                                            {item.placement?.name || 'Umum'}
                                        </span>
                                    </div>

                                    <h3 className="line-clamp-1 text-sm font-bold text-slate-800">
                                        {item.title_id || item.title_en || '(Tanpa Judul)'}
                                    </h3>
                                    {item.title_en && (
                                        <p className="line-clamp-1 text-xs italic text-slate-400">
                                            {item.title_en}
                                        </p>
                                    )}
                                    {(item.description_id || item.description_en) && (
                                        <p className="line-clamp-2 text-xs text-slate-600">
                                            {item.description_id || item.description_en}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(item)}
                                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDeleteGallery(item.id)}
                                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* ── MODAL TAMBAH / EDIT FOTO GALERI ────────────────────────── */}
            {form && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                            <h2 className="text-lg font-bold text-slate-800">
                                {form.id === null ? 'Tambah Foto Galeri' : 'Edit Foto Galeri'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setForm(null)}
                                className="text-sm text-slate-400 hover:text-slate-600"
                            >
                                ✕
                            </button>
                        </div>

                        {form.error && (
                            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                                {form.error}
                            </div>
                        )}

                        <form onSubmit={handleSubmitGallery} className="space-y-4">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Kategori Galeri
                                    </label>
                                    <select
                                        value={form.category_id}
                                        onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                    >
                                        <option value="">-- Pilih Kategori --</option>
                                        {categories.map((c) => (
                                            <option key={c.id} value={String(c.id)}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Penempatan (Placement)
                                    </label>
                                    <select
                                        value={form.placement_id}
                                        onChange={(e) => setForm({ ...form, placement_id: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                    >
                                        <option value="">-- Pilih Penempatan --</option>
                                        {placements.map((p) => (
                                            <option key={p.id} value={String(p.id)}>
                                                {p.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Urutan Tampil
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={form.sort_order}
                                        onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>

                            {/* Bilingual Judul & Deskripsi */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                                    <p className="text-xs font-bold uppercase text-slate-500">
                                        Konten Indonesia (ID)
                                    </p>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Judul Foto (ID)
                                        </label>
                                        <input
                                            type="text"
                                            value={form.title_id}
                                            onChange={(e) => setForm({ ...form, title_id: e.target.value })}
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Deskripsi (ID)
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={form.description_id}
                                            onChange={(e) =>
                                                setForm({ ...form, description_id: e.target.value })
                                            }
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                                    <p className="text-xs font-bold uppercase text-slate-500">
                                        English Content (EN)
                                    </p>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Photo Title (EN)
                                        </label>
                                        <input
                                            type="text"
                                            value={form.title_en}
                                            onChange={(e) => setForm({ ...form, title_en: e.target.value })}
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Description (EN)
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={form.description_en}
                                            onChange={(e) =>
                                                setForm({ ...form, description_en: e.target.value })
                                            }
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* File Upload & Preview */}
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    File Gambar {form.id === null ? '*' : '(Opsional jika tidak diganti)'}
                                </label>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleFileChange}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                                {(previewNewUrl || form.currentImageUrl) && (
                                    <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-2">
                                        <img
                                            src={previewNewUrl || form.currentImageUrl}
                                            alt="Preview"
                                            className="mx-auto max-h-48 rounded object-contain"
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setForm(null)}
                                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={form.saving}
                                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {form.saving ? 'Menyimpan...' : 'Simpan Foto'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── MODAL KELOLA KATEGORI GALERI ───────────────────────────── */}
            {showCategoryModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h2 className="text-lg font-bold text-slate-800">Kelola Kategori Galeri</h2>
                            <button
                                type="button"
                                onClick={() => setShowCategoryModal(false)}
                                className="text-sm text-slate-400 hover:text-slate-600"
                            >
                                ✕
                            </button>
                        </div>

                        {catError && (
                            <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
                                {catError}
                            </div>
                        )}

                        <form onSubmit={handleSaveCategory} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                            <input
                                type="text"
                                required
                                placeholder="Nama Kategori (ID) *"
                                value={catName}
                                onChange={(e) => setCatName(e.target.value)}
                                className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-4"
                            />
                            <input
                                type="text"
                                placeholder="Category Name (EN)"
                                value={catNameEn}
                                onChange={(e) => setCatNameEn(e.target.value)}
                                className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-4"
                            />
                            <input
                                type="number"
                                min={0}
                                placeholder="Urutan"
                                value={catOrder}
                                onChange={(e) => setCatOrder(e.target.value)}
                                className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
                            />
                            <button
                                type="submit"
                                disabled={catSaving}
                                className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 sm:col-span-2"
                            >
                                {editingCatId === null ? 'Tambah' : 'Update'}
                            </button>
                        </form>

                        {editingCatId !== null && (
                            <button
                                type="button"
                                onClick={resetCategoryForm}
                                className="text-xs text-slate-500 underline"
                            >
                                Batal edit kategori
                            </button>
                        )}

                        <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                            {categories.length === 0 ? (
                                <p className="p-4 text-center text-xs text-slate-400">Belum ada kategori.</p>
                            ) : (
                                categories.map((cat) => (
                                    <div
                                        key={cat.id}
                                        className="flex items-center justify-between px-3.5 py-2.5 text-sm"
                                    >
                                        <div>
                                            <span className="mr-2 text-xs font-semibold text-slate-400">
                                                #{cat.sort_order}
                                            </span>
                                            <span className="font-medium text-slate-800">{cat.name}</span>
                                            {cat.name_en && (
                                                <span className="ml-1.5 text-xs text-slate-400">
                                                    ({cat.name_en})
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => startEditCategory(cat)}
                                                className="text-xs font-medium text-blue-600 hover:underline"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteCategory(cat.id)}
                                                className="text-xs font-medium text-red-600 hover:underline"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ── MODAL KELOLA PENEMPATAN GALERI ─────────────────────────── */}
            {showPlacementModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h2 className="text-lg font-bold text-slate-800">Kelola Penempatan Galeri</h2>
                            <button
                                type="button"
                                onClick={() => setShowPlacementModal(false)}
                                className="text-sm text-slate-400 hover:text-slate-600"
                            >
                                ✕
                            </button>
                        </div>

                        {placeError && (
                            <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
                                {placeError}
                            </div>
                        )}

                        <form onSubmit={handleSavePlacement} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                            <input
                                type="text"
                                required
                                placeholder="Nama Penempatan (mis. Beranda) *"
                                value={placeName}
                                onChange={(e) => setPlaceName(e.target.value)}
                                className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-7"
                            />
                            <input
                                type="number"
                                min={0}
                                placeholder="Urutan"
                                value={placeOrder}
                                onChange={(e) => setPlaceOrder(e.target.value)}
                                className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
                            />
                            <button
                                type="submit"
                                disabled={placeSaving}
                                className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 sm:col-span-3"
                            >
                                {editingPlaceId === null ? 'Tambah' : 'Update'}
                            </button>
                        </form>

                        {editingPlaceId !== null && (
                            <button
                                type="button"
                                onClick={resetPlacementForm}
                                className="text-xs text-slate-500 underline"
                            >
                                Batal edit penempatan
                            </button>
                        )}

                        <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                            {placements.length === 0 ? (
                                <p className="p-4 text-center text-xs text-slate-400">Belum ada penempatan.</p>
                            ) : (
                                placements.map((p) => (
                                    <div
                                        key={p.id}
                                        className="flex items-center justify-between px-3.5 py-2.5 text-sm"
                                    >
                                        <div>
                                            <span className="mr-2 text-xs font-semibold text-slate-400">
                                                #{p.sort_order}
                                            </span>
                                            <span className="font-medium text-slate-800">{p.name}</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => startEditPlacement(p)}
                                                className="text-xs font-medium text-blue-600 hover:underline"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeletePlacement(p.id)}
                                                className="text-xs font-medium text-red-600 hover:underline"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ── MODAL LIGHTBOX PREVIEW GAMBAR ──────────────────────────── */}
            {previewImage && (
                <div
                    onClick={() => setPreviewImage(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
                >
                    <img
                        src={previewImage}
                        alt="Preview Galeri"
                        className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain shadow-2xl"
                    />
                </div>
            )}
        </div>
    );
}