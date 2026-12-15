import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    CheckCircle2,
    Edit3,
    FileText,
    FolderKanban,
    Image as ImageIcon,
    Layers,
    Package,
    Plus,
    Save,
    Search,
    Star,
    Trash2,
    X,
} from 'lucide-react';
import apiClient from '../../api/client';

const EMPTY_PRODUCT_FORM = {
    id: null,
    category_id: '',
    name: '',
    name_en: '',
    industry_tag: 'Telecom & Broadband',
    industry_tag_en: 'Telecom & Broadband',
    principal_name: '',
    summary: '',
    summary_en: '',
    description: '',
    description_en: '',
    features: [''],
    features_en: [''],
    is_featured: false,
    show_on_compro: true,
    sort_order: 1,
    image: null,
    datasheet: null,
    remove_datasheet: false,
};

const EMPTY_CATEGORY_FORM = {
    id: null,
    name: '',
    name_en: '',
    sort_order: 1,
};

function getNextOrder(items) {
    if (!Array.isArray(items) || items.length === 0) return 1;
    const maxOrder = Math.max(...items.map((item) => Number(item.sort_order) || 0));
    return maxOrder + 1;
}

function extractErrorMessage(err, fallback) {
    if (err?.response?.data?.message) return err.response.data.message;
    if (err?.details) return err.details;
    if (err?.message) return err.message;
    return fallback;
}

export default function ProductAdmin() {
    const [activeTab, setActiveTab] = useState('products'); // 'products' | 'categories'
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Section Header State (Bilingual ID/EN)
    const [sectionForm, setSectionForm] = useState({
        title_id: '',
        title_en: '',
        description_id: '',
        description_en: '',
    });
    const [savingSection, setSavingSection] = useState(false);

    // Filter State
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    // Product Modal State
    const [productModalOpen, setProductModalOpen] = useState(false);
    const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
    const [imagePreview, setImagePreview] = useState(null);
    const [existingDatasheetUrl, setExistingDatasheetUrl] = useState(null);
    const [submittingProduct, setSubmittingProduct] = useState(false);

    // Category Modal State
    const [categoryModalOpen, setCategoryModalOpen] = useState(false);
    const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY_FORM);
    const [submittingCategory, setSubmittingCategory] = useState(false);

    const loadAll = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const [prodRes, catRes, secRes] = await Promise.all([
                apiClient.get('/admin/product/product_list/get_product'),
                apiClient.get('/admin/product_category/data'),
                apiClient.get('/admin/product/product_list/section').catch(() => null),
            ]);

            const prodList = Array.isArray(prodRes) ? prodRes : prodRes?.data || [];
            const catList = Array.isArray(catRes) ? catRes : catRes?.data || [];

            setProducts(prodList);
            setCategories(catList);

            if (secRes) {
                setSectionForm({
                    title_id: secRes.title_id || '',
                    title_en: secRes.title_en || '',
                    description_id: secRes.description_id || '',
                    description_en: secRes.description_en || '',
                });
            }
        } catch (err) {
            setError(extractErrorMessage(err, 'Gagal memuat data produk.'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAll();
    }, [loadAll]);

    const filteredProducts = useMemo(() => {
        return products.filter((item) => {
            const matchesCategory =
                selectedCategory === 'all' ||
                String(item.category_id) === String(selectedCategory);

            const q = searchQuery.trim().toLowerCase();
            const matchesSearch =
                !q ||
                (item.name || '').toLowerCase().includes(q) ||
                (item.name_en || '').toLowerCase().includes(q) ||
                (item.summary || '').toLowerCase().includes(q) ||
                (item.summary_en || '').toLowerCase().includes(q) ||
                (item.industry_tag || '').toLowerCase().includes(q) ||
                (item.principal_name || '').toLowerCase().includes(q) ||
                (item.category?.name || '').toLowerCase().includes(q);

            return matchesCategory && matchesSearch;
        });
    }, [products, selectedCategory, searchQuery]);

    /* ── Section Header Handlers ───────────────────────────────────── */
    const handleSaveSection = async (e) => {
        e.preventDefault();
        setSavingSection(true);
        setError('');
        setSuccess('');
        try {
            const res = await apiClient.post(
                '/admin/product/product_list/update_section',
                sectionForm,
            );
            setSuccess(res?.message || 'Teks halaman produk berhasil disimpan.');
        } catch (err) {
            setError(extractErrorMessage(err, 'Gagal menyimpan teks halaman produk.'));
        } finally {
            setSavingSection(false);
        }
    };

    /* ── Product CRUD Handlers ─────────────────────────────────────── */
    const openCreateProduct = () => {
        setError('');
        setSuccess('');
        setProductForm({
            ...EMPTY_PRODUCT_FORM,
            category_id: categories[0]?.id ? String(categories[0].id) : '',
            sort_order: getNextOrder(products),
        });
        setImagePreview(null);
        setExistingDatasheetUrl(null);
        setProductModalOpen(true);
    };

    const openEditProduct = (item) => {
        setError('');
        setSuccess('');
        setProductForm({
            id: item.id,
            category_id: item.category_id ? String(item.category_id) : '',
            name: item.name || '',
            name_en: item.name_en || '',
            industry_tag: item.industry_tag || '',
            industry_tag_en: item.industry_tag_en || '',
            principal_name: item.principal_name || '',
            summary: item.summary || '',
            summary_en: item.summary_en || '',
            description: item.description || '',
            description_en: item.description_en || '',
            features:
                Array.isArray(item.features) && item.features.length > 0
                    ? item.features
                    : [''],
            features_en:
                Array.isArray(item.features_en) && item.features_en.length > 0
                    ? item.features_en
                    : [''],
            is_featured: Boolean(item.is_featured),
            show_on_compro: Boolean(item.show_on_compro),
            sort_order: item.sort_order ?? 0,
            image: null,
            datasheet: null,
            remove_datasheet: false,
        });
        setImagePreview(item.image_url || null);
        setExistingDatasheetUrl(item.datasheet_url || null);
        setProductModalOpen(true);
    };

    const handleFeatureChange = (langKey, idx, val) => {
        setProductForm((prev) => {
            const list = [...prev[langKey]];
            list[idx] = val;
            return { ...prev, [langKey]: list };
        });
    };

    const addFeatureRow = (langKey) => {
        setProductForm((prev) => ({
            ...prev,
            [langKey]: [...prev[langKey], ''],
        }));
    };

    const removeFeatureRow = (langKey, idx) => {
        setProductForm((prev) => {
            const list = prev[langKey].filter((_, i) => i !== idx);
            return { ...prev, [langKey]: list.length > 0 ? list : [''] };
        });
    };

    const handleSubmitProduct = async (e) => {
        e.preventDefault();
        setSubmittingProduct(true);
        setError('');
        setSuccess('');

        try {
            const fd = new FormData();
            if (productForm.id) fd.append('id', String(productForm.id));
            fd.append('category_id', productForm.category_id);
            fd.append('name', productForm.name.trim());
            fd.append('name_en', productForm.name_en.trim());
            fd.append('industry_tag', productForm.industry_tag.trim());
            fd.append('industry_tag_en', productForm.industry_tag_en.trim());
            fd.append('principal_name', productForm.principal_name.trim());
            fd.append('summary', productForm.summary.trim());
            fd.append('summary_en', productForm.summary_en.trim());
            fd.append('description', productForm.description.trim());
            fd.append('description_en', productForm.description_en.trim());
            fd.append(
                'features',
                JSON.stringify(
                    productForm.features.map((s) => s.trim()).filter(Boolean),
                ),
            );
            fd.append(
                'features_en',
                JSON.stringify(
                    productForm.features_en
                        .map((s) => s.trim())
                        .filter(Boolean),
                ),
            );
            fd.append('is_featured', productForm.is_featured ? '1' : '0');
            fd.append('show_on_compro', productForm.show_on_compro ? '1' : '0');
            fd.append('sort_order', String(productForm.sort_order || 0));

            if (productForm.image) {
                fd.append('image', productForm.image);
            }
            if (productForm.datasheet) {
                fd.append('datasheet', productForm.datasheet);
            }
            if (productForm.remove_datasheet) {
                fd.append('remove_datasheet', '1');
            }

            const endpoint = productForm.id
                ? '/admin/product/product_list/edit'
                : '/admin/product/product_list/add';
            const res = await apiClient.post(endpoint, fd);

            setSuccess(res?.message || 'Data produk berhasil disimpan.');
            setProductModalOpen(false);
            await loadAll();
        } catch (err) {
            setError(extractErrorMessage(err, 'Gagal menyimpan data produk.'));
        } finally {
            setSubmittingProduct(false);
        }
    };

    const handleDeleteProduct = async (item) => {
        if (!window.confirm(`Hapus produk "${item.name}" secara permanen?`)) return;
        setError('');
        setSuccess('');
        try {
            const res = await apiClient.post('/admin/product/product_list/delete', {
                id: item.id,
            });
            setSuccess(res?.message || 'Produk berhasil dihapus.');
            await loadAll();
        } catch (err) {
            setError(extractErrorMessage(err, 'Gagal menghapus produk.'));
        }
    };

    /* ── Category CRUD Handlers ────────────────────────────────────── */
    const openCreateCategory = () => {
        setError('');
        setSuccess('');
        setCategoryForm({
            ...EMPTY_CATEGORY_FORM,
            sort_order: getNextOrder(categories),
        });
        setCategoryModalOpen(true);
    };

    const openEditCategory = (cat) => {
        setError('');
        setSuccess('');
        setCategoryForm({
            id: cat.id,
            name: cat.name || '',
            name_en: cat.name_en || '',
            sort_order: cat.sort_order ?? 0,
        });
        setCategoryModalOpen(true);
    };

    const handleSubmitCategory = async (e) => {
        e.preventDefault();
        setSubmittingCategory(true);
        setError('');
        setSuccess('');
        try {
            const payload = {
                name: categoryForm.name.trim(),
                name_en: categoryForm.name_en.trim() || null,
                sort_order: Number(categoryForm.sort_order) || 0,
            };

            const endpoint = categoryForm.id
                ? '/admin/product_category/edit'
                : '/admin/product_category/add';
            const body = categoryForm.id
                ? { id: categoryForm.id, ...payload }
                : payload;

            const res = await apiClient.post(endpoint, body);
            setSuccess(res?.message || 'Kategori produk berhasil disimpan.');
            setCategoryModalOpen(false);
            await loadAll();
        } catch (err) {
            setError(extractErrorMessage(err, 'Gagal menyimpan kategori produk.'));
        } finally {
            setSubmittingCategory(false);
        }
    };

    const handleDeleteCategory = async (cat) => {
        if (!window.confirm(`Hapus kategori "${cat.name}"?`)) return;
        setError('');
        setSuccess('');
        try {
            const res = await apiClient.post('/admin/product_category/delete', {
                id: cat.id,
            });
            setSuccess(res?.message || 'Kategori produk berhasil dihapus.');
            await loadAll();
        } catch (err) {
            setError(extractErrorMessage(err, 'Gagal menghapus kategori produk.'));
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Halaman */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Katalog Produk & Platform
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Kelola daftar produk perangkat lunak/perangkat keras,
                        kategori filter, serta teks pengantar halaman produk (ID & EN).
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {activeTab === 'products' ? (
                        <button
                            type="button"
                            onClick={openCreateProduct}
                            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-800"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Tambah Produk</span>
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={openCreateCategory}
                            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-800"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Tambah Kategori</span>
                        </button>
                    )}
                </div>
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

            {/* Pengaturan Teks Sub-Header Halaman Produk */}
            <form
                onSubmit={handleSaveSection}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-slate-800">
                            Teks Pengantar Halaman Produk
                        </h2>
                        <p className="text-xs text-slate-500">
                            Ditampilkan tepat di atas tab filter kategori pada
                            halaman publik Produk.
                        </p>
                    </div>
                    <button
                        type="submit"
                        disabled={savingSection}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-slate-900 disabled:opacity-60"
                    >
                        <Save className="h-3.5 w-3.5" />
                        <span>
                            {savingSection ? 'Menyimpan...' : 'Simpan Teks'}
                        </span>
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700">
                            Judul Sub-Header (ID) *
                        </label>
                        <input
                            type="text"
                            required
                            value={sectionForm.title_id}
                            onChange={(e) =>
                                setSectionForm({
                                    ...sectionForm,
                                    title_id: e.target.value,
                                })
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700">
                            Judul Sub-Header (EN)
                        </label>
                        <input
                            type="text"
                            value={sectionForm.title_en}
                            onChange={(e) =>
                                setSectionForm({
                                    ...sectionForm,
                                    title_en: e.target.value,
                                })
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700">
                            Deskripsi Pengantar (ID)
                        </label>
                        <textarea
                            rows={2}
                            value={sectionForm.description_id}
                            onChange={(e) =>
                                setSectionForm({
                                    ...sectionForm,
                                    description_id: e.target.value,
                                })
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700">
                            Deskripsi Pengantar (EN)
                        </label>
                        <textarea
                            rows={2}
                            value={sectionForm.description_en}
                            onChange={(e) =>
                                setSectionForm({
                                    ...sectionForm,
                                    description_en: e.target.value,
                                })
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                        />
                    </div>
                </div>
            </form>

            {/* Tab Navigasi: Daftar Produk & Kategori Produk */}
            <div className="flex items-center gap-2 border-b border-slate-200">
                <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
                        activeTab === 'products'
                            ? 'border-emerald-700 text-emerald-800'
                            : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                >
                    <Package className="h-4 w-4" />
                    <span>Daftar Produk ({products.length})</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('categories')}
                    className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
                        activeTab === 'categories'
                            ? 'border-emerald-700 text-emerald-800'
                            : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                >
                    <Layers className="h-4 w-4" />
                    <span>Kategori Produk ({categories.length})</span>
                </button>
            </div>

            {/* Konten Tab 1: Daftar Produk */}
            {activeTab === 'products' && (
                <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
                    {/* Bar Filter */}
                    <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative w-full sm:max-w-xs">
                            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Cari nama produk, sektor, mitra..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-emerald-600 focus:outline-none"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setSelectedCategory('all')}
                                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                                    selectedCategory === 'all'
                                        ? 'bg-emerald-700 text-white'
                                        : 'border border-slate-300 text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                Semua Produk
                            </button>
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() =>
                                        setSelectedCategory(String(cat.id))
                                    }
                                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                                        String(selectedCategory) ===
                                        String(cat.id)
                                            ? 'bg-emerald-700 text-white'
                                            : 'border border-slate-300 text-slate-600 hover:bg-slate-50'
                                    }`}
                                >
                                    {cat.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Tabel Produk */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                                <tr>
                                    <th className="px-4 py-3">Produk</th>
                                    <th className="px-4 py-3">
                                        Kategori & Sektor
                                    </th>
                                    <th className="px-4 py-3">Fitur & File</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-center">
                                        Urutan
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-8 text-center text-slate-400"
                                        >
                                            Memuat data produk...
                                        </td>
                                    </tr>
                                ) : filteredProducts.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-8 text-center text-slate-400"
                                        >
                                            Belum ada data produk yang sesuai.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredProducts.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-slate-50/70"
                                        >
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-start gap-3">
                                                    {item.image_url ? (
                                                        <img
                                                            src={item.image_url}
                                                            alt={item.name}
                                                            className="h-14 w-20 shrink-0 rounded-lg border border-slate-200 object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                                                            <ImageIcon className="h-5 w-5" />
                                                        </div>
                                                    )}
                                                    <div className="max-w-xs">
                                                        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                                                            <span>
                                                                {item.name}
                                                            </span>
                                                            {item.is_featured && (
                                                                <span
                                                                    title="Produk Utama (Footer)"
                                                                    className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800"
                                                                >
                                                                    <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
                                                                    Utama
                                                                </span>
                                                            )}
                                                        </div>
                                                        {item.principal_name && (
                                                            <div className="text-[11px] font-medium text-emerald-700">
                                                                Mitra:{' '}
                                                                {
                                                                    item.principal_name
                                                                }
                                                            </div>
                                                        )}
                                                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                                                            {item.summary}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="text-xs font-medium text-slate-700">
                                                    {item.category?.name ||
                                                        'Tanpa Kategori'}
                                                </div>
                                                {item.industry_tag && (
                                                    <span className="mt-1 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                                                        {item.industry_tag}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 text-xs text-slate-600">
                                                <div>
                                                    {item.features?.length || 0}{' '}
                                                    fitur utama
                                                </div>
                                                {item.datasheet_url && (
                                                    <a
                                                        href={
                                                            item.datasheet_url
                                                        }
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="mt-1 inline-flex items-center gap-1 text-emerald-700 hover:underline"
                                                    >
                                                        <FileText className="h-3.5 w-3.5" />
                                                        <span>Datasheet</span>
                                                    </a>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                {item.show_on_compro ? (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                                        Tampil
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                                                        Draft
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 text-center text-xs font-medium text-slate-600">
                                                {item.sort_order}
                                            </td>
                                            <td className="px-4 py-3.5 text-right">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditProduct(
                                                                item,
                                                            )
                                                        }
                                                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                                                        title="Edit Produk"
                                                    >
                                                        <Edit3 className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDeleteProduct(
                                                                item,
                                                            )
                                                        }
                                                        className="rounded-lg border border-red-200 p-1.5 text-red-600 transition hover:bg-red-50"
                                                        title="Hapus Produk"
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
            )}

            {/* Konten Tab 2: Kategori Produk */}
            {activeTab === 'categories' && (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                            <tr>
                                <th className="px-4 py-3">
                                    Nama Kategori (ID)
                                </th>
                                <th className="px-4 py-3">
                                    Nama Kategori (EN)
                                </th>
                                <th className="px-4 py-3 text-center">
                                    Jumlah Produk
                                </th>
                                <th className="px-4 py-3 text-center">
                                    Urutan
                                </th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {categories.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-8 text-center text-slate-400"
                                    >
                                        Belum ada kategori produk.
                                    </td>
                                </tr>
                            ) : (
                                categories.map((cat) => (
                                    <tr
                                        key={cat.id}
                                        className="hover:bg-slate-50"
                                    >
                                        <td className="px-4 py-3 font-medium text-slate-800">
                                            {cat.name}
                                        </td>
                                        <td className="px-4 py-3 text-slate-500">
                                            {cat.name_en || '-'}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                                                <FolderKanban className="h-3 w-3" />
                                                {cat.products_count ?? 0}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center text-slate-600">
                                            {cat.sort_order}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditCategory(cat)
                                                    }
                                                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                                                >
                                                    <Edit3 className="h-4 w-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDeleteCategory(cat)
                                                    }
                                                    className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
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

            {/* Modal Tambah/Edit Produk */}
            {productModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                            <h3 className="text-lg font-bold text-slate-800">
                                {productForm.id
                                    ? 'Edit Produk'
                                    : 'Tambah Produk Baru'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setProductModalOpen(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmitProduct}
                            className="space-y-4"
                        >
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Kategori Produk (Filter Tab) *
                                    </label>
                                    <select
                                        required
                                        value={productForm.category_id}
                                        onChange={(e) =>
                                            setProductForm({
                                                ...productForm,
                                                category_id: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    >
                                        <option value="">
                                            -- Pilih Kategori --
                                        </option>
                                        {categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Mitra / Principal Global (Opsional)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Contoh: VertiGIS, Skyline, Four-Faith"
                                        value={productForm.principal_name}
                                        onChange={(e) =>
                                            setProductForm({
                                                ...productForm,
                                                principal_name: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Nama Produk (ID) *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Contoh: ConnectMaster™"
                                        value={productForm.name}
                                        onChange={(e) =>
                                            setProductForm({
                                                ...productForm,
                                                name: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Nama Produk (EN)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Contoh: ConnectMaster™"
                                        value={productForm.name_en}
                                        onChange={(e) =>
                                            setProductForm({
                                                ...productForm,
                                                name_en: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Badge Sektor pada Kartu (ID)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Contoh: Telecom & Broadband"
                                        value={productForm.industry_tag}
                                        onChange={(e) =>
                                            setProductForm({
                                                ...productForm,
                                                industry_tag: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Badge Sektor pada Kartu (EN)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Contoh: Telecom & Broadband"
                                        value={productForm.industry_tag_en}
                                        onChange={(e) =>
                                            setProductForm({
                                                ...productForm,
                                                industry_tag_en: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Ringkasan Singkat Kartu (ID) *
                                    </label>
                                    <textarea
                                        rows={2}
                                        required
                                        value={productForm.summary}
                                        onChange={(e) =>
                                            setProductForm({
                                                ...productForm,
                                                summary: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Ringkasan Singkat Kartu (EN)
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={productForm.summary_en}
                                        onChange={(e) =>
                                            setProductForm({
                                                ...productForm,
                                                summary_en: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Deskripsi Detail Produk (ID)
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={productForm.description}
                                        onChange={(e) =>
                                            setProductForm({
                                                ...productForm,
                                                description: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Deskripsi Detail Produk (EN)
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={productForm.description_en}
                                        onChange={(e) =>
                                            setProductForm({
                                                ...productForm,
                                                description_en: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Poin Fitur Utama */}
                            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
                                <div>
                                    <div className="mb-2 flex items-center justify-between">
                                        <label className="text-xs font-semibold text-slate-700">
                                            Fitur / Kapabilitas Utama (ID)
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                addFeatureRow('features')
                                            }
                                            className="text-xs font-medium text-emerald-700 hover:underline"
                                        >
                                            + Tambah Poin
                                        </button>
                                    </div>
                                    <div className="space-y-2">
                                        {productForm.features.map((feat, i) => (
                                            <div
                                                key={i}
                                                className="flex items-center gap-1.5"
                                            >
                                                <input
                                                    type="text"
                                                    placeholder={`Fitur ${i + 1}`}
                                                    value={feat}
                                                    onChange={(e) =>
                                                        handleFeatureChange(
                                                            'features',
                                                            i,
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeFeatureRow(
                                                            'features',
                                                            i,
                                                        )
                                                    }
                                                    className="p-1 text-slate-400 hover:text-red-600"
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <div className="mb-2 flex items-center justify-between">
                                        <label className="text-xs font-semibold text-slate-700">
                                            Fitur / Kapabilitas Utama (EN)
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                addFeatureRow('features_en')
                                            }
                                            className="text-xs font-medium text-emerald-700 hover:underline"
                                        >
                                            + Add Point
                                        </button>
                                    </div>
                                    <div className="space-y-2">
                                        {productForm.features_en.map(
                                            (feat, i) => (
                                                <div
                                                    key={i}
                                                    className="flex items-center gap-1.5"
                                                >
                                                    <input
                                                        type="text"
                                                        placeholder={`Feature ${i + 1}`}
                                                        value={feat}
                                                        onChange={(e) =>
                                                            handleFeatureChange(
                                                                'features_en',
                                                                i,
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeFeatureRow(
                                                                'features_en',
                                                                i,
                                                            )
                                                        }
                                                        className="p-1 text-slate-400 hover:text-red-600"
                                                    >
                                                        <X className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Upload Gambar & Datasheet PDF */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Gambar / Screenshot Produk (JPG/PNG/WEBP)
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={(e) => {
                                            const file =
                                                e.target.files?.[0] || null;
                                            setProductForm({
                                                ...productForm,
                                                image: file,
                                            });
                                            if (file) {
                                                setImagePreview(
                                                    URL.createObjectURL(file),
                                                );
                                            }
                                        }}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                    {imagePreview && (
                                        <img
                                            src={imagePreview}
                                            alt="Preview"
                                            className="mt-2 h-24 w-40 rounded-lg border border-slate-200 object-cover"
                                        />
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Brosur / Datasheet PDF (Opsional)
                                    </label>
                                    <input
                                        type="file"
                                        accept="application/pdf"
                                        onChange={(e) =>
                                            setProductForm({
                                                ...productForm,
                                                datasheet:
                                                    e.target.files?.[0] || null,
                                                remove_datasheet: false,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                    {existingDatasheetUrl &&
                                        !productForm.remove_datasheet && (
                                            <div className="mt-2 flex items-center gap-3 text-xs">
                                                <a
                                                    href={existingDatasheetUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="text-emerald-700 underline"
                                                >
                                                    Lihat Datasheet Saat Ini
                                                </a>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setProductForm({
                                                            ...productForm,
                                                            remove_datasheet: true,
                                                        })
                                                    }
                                                    className="text-red-600 hover:underline"
                                                >
                                                    Hapus PDF
                                                </button>
                                            </div>
                                        )}
                                </div>
                            </div>

                            {/* Pengaturan Tampil & Urutan */}
                            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
                                <div className="flex flex-wrap items-center gap-5">
                                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                                        <input
                                            type="checkbox"
                                            checked={productForm.show_on_compro}
                                            onChange={(e) =>
                                                setProductForm({
                                                    ...productForm,
                                                    show_on_compro:
                                                        e.target.checked,
                                                })
                                            }
                                            className="rounded border-slate-300 text-emerald-700"
                                        />
                                        <span>Tampilkan di Website Publik</span>
                                    </label>

                                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                                        <input
                                            type="checkbox"
                                            checked={productForm.is_featured}
                                            onChange={(e) =>
                                                setProductForm({
                                                    ...productForm,
                                                    is_featured:
                                                        e.target.checked,
                                                })
                                            }
                                            className="rounded border-slate-300 text-emerald-700"
                                        />
                                        <span>
                                            Jadikan Produk Utama (Footer &
                                            Unggulan)
                                        </span>
                                    </label>
                                </div>

                                <div className="flex items-center gap-2">
                                    <label className="text-xs font-medium text-slate-700">
                                        Urutan:
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={productForm.sort_order}
                                        onChange={(e) =>
                                            setProductForm({
                                                ...productForm,
                                                sort_order: Number(
                                                    e.target.value,
                                                ),
                                            })
                                        }
                                        className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setProductModalOpen(false)}
                                    className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={submittingProduct}
                                    className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
                                >
                                    {submittingProduct
                                        ? 'Menyimpan...'
                                        : 'Simpan Produk'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Tambah/Edit Kategori Produk */}
            {categoryModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                            <h3 className="text-base font-bold text-slate-800">
                                {categoryForm.id
                                    ? 'Edit Kategori Produk'
                                    : 'Tambah Kategori Produk'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setCategoryModalOpen(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmitCategory}
                            className="space-y-4"
                        >
                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">
                                    Nama Kategori (ID) *
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Contoh: Network Planning & GIS Spasial"
                                    value={categoryForm.name}
                                    onChange={(e) =>
                                        setCategoryForm({
                                            ...categoryForm,
                                            name: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">
                                    Nama Kategori (EN)
                                </label>
                                <input
                                    type="text"
                                    placeholder="Contoh: Network Planning & Spatial GIS"
                                    value={categoryForm.name_en}
                                    onChange={(e) =>
                                        setCategoryForm({
                                            ...categoryForm,
                                            name_en: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">
                                    Urutan Tampil
                                </label>
                                <input
                                    type="number"
                                    min={0}
                                    value={categoryForm.sort_order}
                                    onChange={(e) =>
                                        setCategoryForm({
                                            ...categoryForm,
                                            sort_order: Number(e.target.value),
                                        })
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setCategoryModalOpen(false)}
                                    className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={submittingCategory}
                                    className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
                                >
                                    {submittingCategory
                                        ? 'Menyimpan...'
                                        : 'Simpan Kategori'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}