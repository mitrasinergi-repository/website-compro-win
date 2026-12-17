import { useEffect, useMemo, useState } from 'react';
import {
    Briefcase,
    CheckCircle2,
    Eye,
    EyeOff,
    FolderKanban,
    Image as ImageIcon,
    Pencil,
    Plus,
    Search,
    Star,
    Tag,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import apiClient from '../../api/client';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';

const INITIAL_PROJECT_FORM = {
    category_id: '',
    title: '',
    title_en: '',
    client_name: '',
    project_year: '',
    summary: '',
    summary_en: '',
    description: '',
    description_en: '',
    is_featured: false,
    show_on_compro: true,
    sort_order: 0,
};

const INITIAL_CATEGORY_FORM = {
    name: '',
    name_en: '',
    sort_order: 0,
};

export default function AdminProjects() {
    // Tab aktif di dalam halaman Manajemen Proyek ('projects' | 'categories')
    const [activeTab, setActiveTab] = useState('projects');

    // State Proyek
    const [projects, setProjects] = useState([]);
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState('');
    const [filterCategoryId, setFilterCategoryId] = useState('all');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Modal Form Data Proyek (terpisah dari gambar)
    const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [projectForm, setProjectForm] = useState(INITIAL_PROJECT_FORM);
    const [submittingProject, setSubmittingProject] = useState(false);
    const [projectFormError, setProjectFormError] = useState('');

    // Modal Khusus Project Images (terpisah per proyek)
    const [imageModalProject, setImageModalProject] = useState(null);
    const [projectImages, setProjectImages] = useState([]);
    const [loadingImages, setLoadingImages] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [imageCaption, setImageCaption] = useState('');
    const [uploadingImages, setUploadingImages] = useState(false);
    const [imageError, setImageError] = useState('');

    // Modal Khusus Kategori Proyek (terpisah dari form proyek)
    const [loadingCategories, setLoadingCategories] = useState(false);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [categoryForm, setCategoryForm] = useState(INITIAL_CATEGORY_FORM);
    const [submittingCategory, setSubmittingCategory] = useState(false);
    const [categoryFormError, setCategoryFormError] = useState('');

    const fetchProjects = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.get('/admin/project');
            setProjects(res?.projects || []);
            if (res?.categories) {
                setCategories(res.categories);
            }
        } catch (err) {
            setError(err.message || 'Gagal memuat data proyek.');
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        setLoadingCategories(true);
        try {
            const res = await apiClient.get('/admin/project_category');
            setCategories(res?.categories || []);
        } catch (err) {
            setError(err.message || 'Gagal memuat kategori proyek.');
        } finally {
            setLoadingCategories(false);
        }
    };

    useEffect(() => {
        fetchProjects();
        fetchCategories();
    }, []);

    const filteredProjects = useMemo(() => {
        const q = search.trim().toLowerCase();
        return projects.filter((p) => {
            if (
                filterCategoryId !== 'all' &&
                String(p.category_id) !== String(filterCategoryId)
            ) {
                return false;
            }
            if (!q) return true;
            return (
                p.title?.toLowerCase().includes(q) ||
                p.title_en?.toLowerCase().includes(q) ||
                p.category_name?.toLowerCase().includes(q) ||
                p.client_name?.toLowerCase().includes(q) ||
                p.summary?.toLowerCase().includes(q)
            );
        });
    }, [projects, search, filterCategoryId]);

    // --- Handler Form Proyek ---
    const openAddProjectModal = () => {
        setEditingProject(null);
        setProjectForm({
            ...INITIAL_PROJECT_FORM,
            category_id: categories[0]?.id ? String(categories[0].id) : '',
        });
        setProjectFormError('');
        setIsProjectModalOpen(true);
    };

    const openEditProjectModal = (item) => {
        setEditingProject(item);
        setProjectForm({
            category_id: item.category_id ? String(item.category_id) : '',
            title: item.title || '',
            title_en: item.title_en || '',
            client_name: item.client_name || '',
            project_year: item.project_year || '',
            summary: item.summary || '',
            summary_en: item.summary_en || '',
            description: item.description || '',
            description_en: item.description_en || '',
            is_featured: Boolean(item.is_featured),
            show_on_compro:
                item.show_on_compro !== undefined
                    ? Boolean(item.show_on_compro)
                    : true,
            sort_order: item.sort_order ?? 0,
        });
        setProjectFormError('');
        setIsProjectModalOpen(true);
    };

    const handleProjectSubmit = async (e) => {
        e.preventDefault();
        setSubmittingProject(true);
        setProjectFormError('');

        const payload = {
            ...(editingProject ? { id: editingProject.id } : {}),
            category_id: Number(projectForm.category_id),
            title: projectForm.title,
            title_en: projectForm.title_en || null,
            client_name: projectForm.client_name || null,
            project_year: projectForm.project_year || null,
            summary: projectForm.summary,
            summary_en: projectForm.summary_en || null,
            description: projectForm.description || null,
            description_en: projectForm.description_en || null,
            is_featured: projectForm.is_featured ? 1 : 0,
            show_on_compro: projectForm.show_on_compro ? 1 : 0,
            sort_order: Number(projectForm.sort_order) || 0,
        };

        try {
            if (editingProject) {
                await apiClient.post('/admin/project/edit', payload);
            } else {
                await apiClient.post('/admin/project/add', payload);
            }
            setIsProjectModalOpen(false);
            await Promise.all([fetchProjects(), fetchCategories()]);
        } catch (err) {
            setProjectFormError(err.message || 'Gagal menyimpan data proyek.');
        } finally {
            setSubmittingProject(false);
        }
    };

    const handleDeleteProject = async (item) => {
        if (
            !window.confirm(
                `Hapus proyek "${item.title}" beserta seluruh fotonya?`
            )
        ) {
            return;
        }
        try {
            await apiClient.post('/admin/project/delete', { id: item.id });
            await Promise.all([fetchProjects(), fetchCategories()]);
        } catch (err) {
            alert(err.message || 'Gagal menghapus proyek.');
        }
    };

    // --- Handler Kategori Proyek ---
    const openAddCategoryModal = () => {
        setEditingCategory(null);
        setCategoryForm({
            ...INITIAL_CATEGORY_FORM,
            sort_order: categories.length + 1,
        });
        setCategoryFormError('');
        setIsCategoryModalOpen(true);
    };

    const openEditCategoryModal = (cat) => {
        setEditingCategory(cat);
        setCategoryForm({
            name: cat.name || '',
            name_en: cat.name_en || '',
            sort_order: cat.sort_order ?? 0,
        });
        setCategoryFormError('');
        setIsCategoryModalOpen(true);
    };

    const handleCategorySubmit = async (e) => {
        e.preventDefault();
        setSubmittingCategory(true);
        setCategoryFormError('');

        const payload = {
            ...(editingCategory ? { id: editingCategory.id } : {}),
            name: categoryForm.name,
            name_en: categoryForm.name_en || null,
            sort_order: Number(categoryForm.sort_order) || 0,
        };

        try {
            if (editingCategory) {
                await apiClient.post('/admin/project_category/edit', payload);
            } else {
                await apiClient.post('/admin/project_category/add', payload);
            }
            setIsCategoryModalOpen(false);
            await Promise.all([fetchCategories(), fetchProjects()]);
        } catch (err) {
            setCategoryFormError(
                err.message || 'Gagal menyimpan kategori proyek.'
            );
        } finally {
            setSubmittingCategory(false);
        }
    };

    const handleDeleteCategory = async (cat) => {
        if (
            !window.confirm(
                `Hapus kategori "${cat.name}"? Proyek yang memakai kategori ini tidak ikut terhapus.`
            )
        ) {
            return;
        }
        try {
            await apiClient.post('/admin/project_category/delete', {
                id: cat.id,
            });
            await Promise.all([fetchCategories(), fetchProjects()]);
        } catch (err) {
            alert(err.message || 'Gagal menghapus kategori.');
        }
    };

    // --- Handler Khusus Project Images ---
    const loadProjectImages = async (projectId) => {
        setLoadingImages(true);
        setImageError('');
        try {
            const res = await apiClient.get(
                `/admin/project_image?project_id=${projectId}`
            );
            setProjectImages(res?.images || []);
        } catch (err) {
            setImageError(err.message || 'Gagal memuat foto proyek.');
        } finally {
            setLoadingImages(false);
        }
    };

    const openImageModal = async (project) => {
        setImageModalProject(project);
        setSelectedFiles([]);
        setImageCaption('');
        setImageError('');
        await loadProjectImages(project.id);
    };

    const handleUploadImages = async (e) => {
        e.preventDefault();
        if (!imageModalProject || selectedFiles.length === 0) return;

        setUploadingImages(true);
        setImageError('');

        const fd = new FormData();
        fd.append('project_id', String(imageModalProject.id));
        if (imageCaption.trim()) {
            fd.append('caption', imageCaption.trim());
        }
        selectedFiles.forEach((file) => {
            fd.append('images[]', file);
        });

        try {
            await apiClient.post('/admin/project_image/add', fd);
            setSelectedFiles([]);
            setImageCaption('');
            await loadProjectImages(imageModalProject.id);
            await fetchProjects();
        } catch (err) {
            setImageError(err.message || 'Gagal mengunggah foto proyek.');
        } finally {
            setUploadingImages(false);
        }
    };

    const handleSetPrimaryImage = async (imgId) => {
        if (!imageModalProject) return;
        try {
            await apiClient.post('/admin/project_image/set_primary', {
                id: imgId,
            });
            await loadProjectImages(imageModalProject.id);
            await fetchProjects();
        } catch (err) {
            setImageError(err.message || 'Gagal menetapkan cover utama.');
        }
    };

    const handleDeleteImage = async (imgId) => {
        if (!imageModalProject) return;
        if (!window.confirm('Hapus foto proyek ini?')) return;
        try {
            await apiClient.post('/admin/project_image/delete', { id: imgId });
            await loadProjectImages(imageModalProject.id);
            await fetchProjects();
        } catch (err) {
            setImageError(err.message || 'Gagal menghapus foto.');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Halaman */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-800">
                        Manajemen Proyek
                    </h1>
                    <p className="text-sm text-slate-500">
                        Kelola portofolio proyek, kategori industri, dan galeri
                        dokumentasi masing-masing proyek.
                    </p>
                </div>

                {activeTab === 'projects' ? (
                    <Button
                        onClick={openAddProjectModal}
                        className="flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Tambah Proyek</span>
                    </Button>
                ) : (
                    <Button
                        onClick={openAddCategoryModal}
                        className="flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Tambah Kategori</span>
                    </Button>
                )}
            </div>

            {/* Tab Navigasi di Dalam Menu Proyek */}
            <div className="flex items-center gap-2 border-b border-slate-200">
                <button
                    type="button"
                    onClick={() => setActiveTab('projects')}
                    className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                        activeTab === 'projects'
                            ? 'border-blue-700 text-blue-700'
                            : 'border-transparent text-slate-500 hover:text-slate-700'
                    }`}
                >
                    <FolderKanban className="h-4 w-4" />
                    <span>Daftar Proyek ({projects.length})</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab('categories')}
                    className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                        activeTab === 'categories'
                            ? 'border-blue-700 text-blue-700'
                            : 'border-transparent text-slate-500 hover:text-slate-700'
                    }`}
                >
                    <Tag className="h-4 w-4" />
                    <span>Kategori Proyek ({categories.length})</span>
                </button>
            </div>

            {/* TAB 1: DAFTAR PROYEK */}
            {activeTab === 'projects' && (
                <Card>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="relative w-full max-w-xs">
                            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari judul proyek, klien..."
                                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-600 focus:outline-none"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => setFilterCategoryId('all')}
                                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                                    filterCategoryId === 'all'
                                        ? 'bg-blue-800 text-white'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                Semua ({projects.length})
                            </button>
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() =>
                                        setFilterCategoryId(String(cat.id))
                                    }
                                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                                        String(filterCategoryId) ===
                                        String(cat.id)
                                            ? 'bg-blue-800 text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                                >
                                    {cat.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {loading ? (
                        <p className="py-8 text-center text-sm text-slate-500">
                            Memuat data proyek...
                        </p>
                    ) : error ? (
                        <p className="py-8 text-center text-sm text-red-600">
                            {error}
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                                        <th className="px-4 py-3">Proyek</th>
                                        <th className="px-4 py-3">Kategori</th>
                                        <th className="px-4 py-3">
                                            Klien / Tahun
                                        </th>
                                        <th className="px-4 py-3">Sorotan</th>
                                        <th className="px-4 py-3">Website</th>
                                        <th className="px-4 py-3 text-right">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                    {filteredProjects.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-4 py-8 text-center text-slate-500"
                                            >
                                                Belum ada data proyek.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredProjects.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="hover:bg-slate-50"
                                            >
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        {item.cover_url ? (
                                                            <img
                                                                src={
                                                                    item.cover_url
                                                                }
                                                                alt={item.title}
                                                                className="h-12 w-16 shrink-0 rounded-lg object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                                                                <ImageIcon className="h-5 w-5" />
                                                            </div>
                                                        )}
                                                        <div className="max-w-xs">
                                                            <div className="font-semibold text-slate-800">
                                                                {item.title}
                                                            </div>
                                                            <div className="truncate text-xs text-slate-500">
                                                                {item.summary}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
                                                        <Briefcase className="h-3 w-3" />
                                                        {item.category_name}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-xs text-slate-600">
                                                    <div>
                                                        {item.client_name ||
                                                            '-'}
                                                    </div>
                                                    <div className="text-slate-400">
                                                        {item.project_year ||
                                                            ''}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    {item.is_featured ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                                                            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                                            Unggulan
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-slate-400">
                                                            Reguler
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {item.show_on_compro ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                                                            <Eye className="h-3 w-3" />
                                                            Tampil
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                                                            <EyeOff className="h-3 w-3" />
                                                            Sembunyi
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openImageModal(
                                                                    item
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                                                            title="Kelola Foto Proyek"
                                                        >
                                                            <ImageIcon className="h-3.5 w-3.5" />
                                                            <span>
                                                                Foto (
                                                                {item.images_count ??
                                                                    0}
                                                                )
                                                            </span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openEditProjectModal(
                                                                    item
                                                                )
                                                            }
                                                            className="rounded p-1.5 text-blue-600 hover:bg-blue-50"
                                                            title="Edit Data Proyek"
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDeleteProject(
                                                                    item
                                                                )
                                                            }
                                                            className="rounded p-1.5 text-red-600 hover:bg-red-50"
                                                            title="Hapus Proyek"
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
                </Card>
            )}

            {/* TAB 2: KATEGORI PROYEK (TERPISAH DARI FORM PROYEK, MASIH DI DALAM MENU PROYEK) */}
            {activeTab === 'categories' && (
                <Card>
                    {loadingCategories ? (
                        <p className="py-8 text-center text-sm text-slate-500">
                            Memuat kategori proyek...
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                                        <th className="px-4 py-3">
                                            Nama Kategori (ID)
                                        </th>
                                        <th className="px-4 py-3">
                                            Category Name (EN)
                                        </th>
                                        <th className="px-4 py-3">Urutan</th>
                                        <th className="px-4 py-3">
                                            Jumlah Proyek
                                        </th>
                                        <th className="px-4 py-3 text-right">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                    {categories.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="px-4 py-8 text-center text-slate-500"
                                            >
                                                Belum ada kategori proyek.
                                            </td>
                                        </tr>
                                    ) : (
                                        categories.map((cat) => (
                                            <tr
                                                key={cat.id}
                                                className="hover:bg-slate-50"
                                            >
                                                <td className="px-4 py-3 font-semibold text-slate-800">
                                                    {cat.name}
                                                </td>
                                                <td className="px-4 py-3 text-slate-600">
                                                    {cat.name_en || '-'}
                                                </td>
                                                <td className="px-4 py-3 text-slate-600">
                                                    {cat.sort_order}
                                                </td>
                                                <td className="px-4 py-3 text-slate-600">
                                                    {cat.projects_count ?? 0}{' '}
                                                    proyek
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <div className="inline-flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openEditCategoryModal(
                                                                    cat
                                                                )
                                                            }
                                                            className="rounded p-1.5 text-blue-600 hover:bg-blue-50"
                                                            title="Edit Kategori"
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDeleteCategory(
                                                                    cat
                                                                )
                                                            }
                                                            className="rounded p-1.5 text-red-600 hover:bg-red-50"
                                                            title="Hapus Kategori"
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
                </Card>
            )}

            {/* MODAL 1: FORM DATA PROYEK */}
            {isProjectModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                            <h2 className="text-lg font-semibold text-slate-800">
                                {editingProject
                                    ? 'Edit Data Proyek'
                                    : 'Tambah Proyek Baru'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setIsProjectModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form
                            onSubmit={handleProjectSubmit}
                            className="flex-1 space-y-4 overflow-y-auto pr-1"
                        >
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Input
                                    label="Judul Proyek (Indonesia)"
                                    value={projectForm.title}
                                    onChange={(e) =>
                                        setProjectForm({
                                            ...projectForm,
                                            title: e.target.value,
                                        })
                                    }
                                    placeholder="Sistem Pemantauan Stasiun Pemancar Relay TVRI"
                                    required
                                />
                                <Input
                                    label="Project Title (English - Opsional)"
                                    value={projectForm.title_en}
                                    onChange={(e) =>
                                        setProjectForm({
                                            ...projectForm,
                                            title_en: e.target.value,
                                        })
                                    }
                                    placeholder="TVRI Relay Transmitter Station Monitoring System"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Kategori Industri
                                    </label>
                                    <select
                                        value={projectForm.category_id}
                                        onChange={(e) =>
                                            setProjectForm({
                                                ...projectForm,
                                                category_id: e.target.value,
                                            })
                                        }
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                                    >
                                        <option value="" disabled>
                                            Pilih Kategori
                                        </option>
                                        {categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <Input
                                    label="Nama Klien"
                                    value={projectForm.client_name}
                                    onChange={(e) =>
                                        setProjectForm({
                                            ...projectForm,
                                            client_name: e.target.value,
                                        })
                                    }
                                    placeholder="TVRI / Deltamas"
                                />

                                <Input
                                    label="Tahun"
                                    value={projectForm.project_year}
                                    onChange={(e) =>
                                        setProjectForm({
                                            ...projectForm,
                                            project_year: e.target.value,
                                        })
                                    }
                                    placeholder="2026"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Ringkasan Singkat (Indonesia)
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={projectForm.summary}
                                        onChange={(e) =>
                                            setProjectForm({
                                                ...projectForm,
                                                summary: e.target.value,
                                            })
                                        }
                                        required
                                        className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-blue-600 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Short Summary (English - Opsional)
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={projectForm.summary_en}
                                        onChange={(e) =>
                                            setProjectForm({
                                                ...projectForm,
                                                summary_en: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-blue-600 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Detail Lengkap Proyek (Indonesia)
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={projectForm.description}
                                        onChange={(e) =>
                                            setProjectForm({
                                                ...projectForm,
                                                description: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-blue-600 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Full Project Detail (English - Opsional)
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={projectForm.description_en}
                                        onChange={(e) =>
                                            setProjectForm({
                                                ...projectForm,
                                                description_en: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-blue-600 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 items-center gap-4 pt-1 sm:grid-cols-3">
                                <Input
                                    label="Urutan Tampil"
                                    type="number"
                                    min="0"
                                    value={projectForm.sort_order}
                                    onChange={(e) =>
                                        setProjectForm({
                                            ...projectForm,
                                            sort_order: e.target.value,
                                        })
                                    }
                                />

                                <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={projectForm.is_featured}
                                        onChange={(e) =>
                                            setProjectForm({
                                                ...projectForm,
                                                is_featured: e.target.checked,
                                            })
                                        }
                                        className="h-4 w-4 rounded border-slate-300"
                                    />
                                    <span>Proyek Unggulan Terbaru</span>
                                </label>

                                <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={projectForm.show_on_compro}
                                        onChange={(e) =>
                                            setProjectForm({
                                                ...projectForm,
                                                show_on_compro:
                                                    e.target.checked,
                                            })
                                        }
                                        className="h-4 w-4 rounded border-slate-300"
                                    />
                                    <span>Tampilkan di Website</span>
                                </label>
                            </div>

                            {projectFormError && (
                                <p className="text-sm text-red-600">
                                    {projectFormError}
                                </p>
                            )}

                            <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => setIsProjectModalOpen(false)}
                                >
                                    Batal
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={submittingProject}
                                >
                                    {submittingProject
                                        ? 'Menyimpan...'
                                        : 'Simpan Proyek'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: FORM KATEGORI PROYEK (TERPISAH) */}
            {isCategoryModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                            <h2 className="text-lg font-semibold text-slate-800">
                                {editingCategory
                                    ? 'Edit Kategori Proyek'
                                    : 'Tambah Kategori Proyek'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setIsCategoryModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form
                            onSubmit={handleCategorySubmit}
                            className="space-y-4"
                        >
                            <Input
                                label="Nama Kategori (Indonesia)"
                                value={categoryForm.name}
                                onChange={(e) =>
                                    setCategoryForm({
                                        ...categoryForm,
                                        name: e.target.value,
                                    })
                                }
                                placeholder="Contoh: Industrial IoT & Energi"
                                required
                            />
                            <Input
                                label="Category Name (English - Opsional)"
                                value={categoryForm.name_en}
                                onChange={(e) =>
                                    setCategoryForm({
                                        ...categoryForm,
                                        name_en: e.target.value,
                                    })
                                }
                                placeholder="Contoh: Industrial IoT & Energy"
                            />
                            <Input
                                label="Urutan Tampil"
                                type="number"
                                min="0"
                                value={categoryForm.sort_order}
                                onChange={(e) =>
                                    setCategoryForm({
                                        ...categoryForm,
                                        sort_order: e.target.value,
                                    })
                                }
                            />

                            {categoryFormError && (
                                <p className="text-sm text-red-600">
                                    {categoryFormError}
                                </p>
                            )}

                            <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() =>
                                        setIsCategoryModalOpen(false)
                                    }
                                >
                                    Batal
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={submittingCategory}
                                >
                                    {submittingCategory
                                        ? 'Menyimpan...'
                                        : 'Simpan Kategori'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 3: KELOLA PROJECT IMAGES (TERPISAH PER PROYEK) */}
            {imageModalProject && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-800">
                                    Galeri Foto Proyek
                                </h2>
                                <p className="text-xs text-slate-500">
                                    {imageModalProject.title}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setImageModalProject(null)}
                                className="text-slate-400 hover:text-slate-600"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex-1 space-y-5 overflow-y-auto pr-1">
                            <form
                                onSubmit={handleUploadImages}
                                className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4"
                            >
                                <div className="text-sm font-semibold text-slate-700">
                                    Unggah Foto Dokumentasi Baru
                                </div>
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-600">
                                            Pilih File Gambar (Bisa multiple)
                                        </label>
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/png,image/jpeg,image/webp"
                                            onChange={(e) =>
                                                setSelectedFiles(
                                                    Array.from(
                                                        e.target.files || []
                                                    )
                                                )
                                            }
                                            className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-700 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-blue-800"
                                        />
                                    </div>
                                    <Input
                                        label="Keterangan / Caption (Opsional)"
                                        value={imageCaption}
                                        onChange={(e) =>
                                            setImageCaption(e.target.value)
                                        }
                                        placeholder="Instalasi panel monitoring..."
                                    />
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-slate-500">
                                        {selectedFiles.length > 0
                                            ? `${selectedFiles.length} file dipilih`
                                            : 'Format: JPG, PNG, WEBP (Maks 5MB/file)'}
                                    </span>
                                    <Button
                                        type="submit"
                                        disabled={
                                            uploadingImages ||
                                            selectedFiles.length === 0
                                        }
                                        className="flex items-center gap-1.5 text-xs"
                                    >
                                        <Upload className="h-3.5 w-3.5" />
                                        <span>
                                            {uploadingImages
                                                ? 'Mengunggah...'
                                                : 'Unggah Foto'}
                                        </span>
                                    </Button>
                                </div>
                            </form>

                            {imageError && (
                                <p className="text-sm text-red-600">
                                    {imageError}
                                </p>
                            )}

                            {loadingImages ? (
                                <p className="py-6 text-center text-sm text-slate-500">
                                    Memuat galeri foto...
                                </p>
                            ) : projectImages.length === 0 ? (
                                <p className="py-8 text-center text-sm text-slate-500">
                                    Belum ada foto untuk proyek ini.
                                </p>
                            ) : (
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                    {projectImages.map((img) => (
                                        <div
                                            key={img.id}
                                            className={`overflow-hidden rounded-xl border ${
                                                img.is_primary
                                                    ? 'border-blue-600 ring-2 ring-blue-100'
                                                    : 'border-slate-200'
                                            }`}
                                        >
                                            <div className="relative h-36 w-full bg-slate-100">
                                                <img
                                                    src={img.image_url}
                                                    alt={
                                                        img.caption ||
                                                        'Foto Proyek'
                                                    }
                                                    className="h-full w-full object-cover"
                                                />
                                                {img.is_primary && (
                                                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-blue-800 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                                                        <CheckCircle2 className="h-3 w-3" />
                                                        Cover Utama
                                                    </span>
                                                )}
                                            </div>
                                            <div className="space-y-2 p-2.5">
                                                <p className="truncate text-xs text-slate-600">
                                                    {img.caption ||
                                                        'Tanpa keterangan'}
                                                </p>
                                                <div className="flex items-center justify-between gap-2 pt-1">
                                                    {!img.is_primary ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleSetPrimaryImage(
                                                                    img.id
                                                                )
                                                            }
                                                            className="rounded bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                                                        >
                                                            Jadikan Cover
                                                        </button>
                                                    ) : (
                                                        <span className="text-[11px] font-medium text-blue-700">
                                                            Cover Aktif
                                                        </span>
                                                    )}

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDeleteImage(
                                                                img.id
                                                            )
                                                        }
                                                        className="rounded p-1 text-red-600 hover:bg-red-50"
                                                        title="Hapus Foto"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="mt-4 flex justify-end border-t border-slate-200 pt-3">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setImageModalProject(null)}
                            >
                                Tutup
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}