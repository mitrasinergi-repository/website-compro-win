import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import apiClient from '../../api/client';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';

const INITIAL_FORM = {
    name: '',
    name_en: '',
    sort_order: 0,
};

export default function AdminProjectCategories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [form, setForm] = useState(INITIAL_FORM);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');

    const fetchCategories = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.get('/admin/project_category');
            setCategories(res?.categories || []);
        } catch (err) {
            setError(err.message || 'Gagal memuat kategori proyek.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const openAddModal = () => {
        setEditingItem(null);
        setForm({
            ...INITIAL_FORM,
            sort_order: categories.length + 1,
        });
        setFormError('');
        setIsModalOpen(true);
    };

    const openEditModal = (item) => {
        setEditingItem(item);
        setForm({
            name: item.name || '',
            name_en: item.name_en || '',
            sort_order: item.sort_order ?? 0,
        });
        setFormError('');
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setFormError('');

        const payload = {
            ...(editingItem ? { id: editingItem.id } : {}),
            name: form.name,
            name_en: form.name_en || null,
            sort_order: Number(form.sort_order) || 0,
        };

        try {
            if (editingItem) {
                await apiClient.post('/admin/project_category/edit', payload);
            } else {
                await apiClient.post('/admin/project_category/add', payload);
            }
            setIsModalOpen(false);
            await fetchCategories();
        } catch (err) {
            setFormError(err.message || 'Gagal menyimpan kategori proyek.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (item) => {
        if (
            !window.confirm(
                `Hapus kategori "${item.name}"? Proyek yang memakai kategori ini tidak ikut terhapus.`
            )
        ) {
            return;
        }
        try {
            await apiClient.post('/admin/project_category/delete', {
                id: item.id,
            });
            await fetchCategories();
        } catch (err) {
            alert(err.message || 'Gagal menghapus kategori.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-800">
                        Kategori Proyek
                    </h1>
                    <p className="text-sm text-slate-500">
                        Kelola master kategori industri (Indonesia & English)
                        untuk filter portofolio proyek.
                    </p>
                </div>
                <Button
                    onClick={openAddModal}
                    className="flex items-center gap-2"
                >
                    <Plus className="h-4 w-4" />
                    <span>Tambah Kategori</span>
                </Button>
            </div>

            <Card>
                {loading ? (
                    <p className="py-8 text-center text-sm text-slate-500">
                        Memuat kategori proyek...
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
                                    <th className="px-4 py-3">
                                        Nama Kategori (ID)
                                    </th>
                                    <th className="px-4 py-3">
                                        Category Name (EN)
                                    </th>
                                    <th className="px-4 py-3">Urutan</th>
                                    <th className="px-4 py-3">Jumlah Proyek</th>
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
                                                {cat.projects_count ?? 0} proyek
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(cat)
                                                        }
                                                        className="rounded p-1.5 text-blue-600 hover:bg-blue-50"
                                                        title="Edit"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(cat)
                                                        }
                                                        className="rounded p-1.5 text-red-600 hover:bg-red-50"
                                                        title="Hapus"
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

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                            <h2 className="text-lg font-semibold text-slate-800">
                                {editingItem
                                    ? 'Edit Kategori Proyek'
                                    : 'Tambah Kategori Proyek'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <Input
                                label="Nama Kategori (Indonesia)"
                                value={form.name}
                                onChange={(e) =>
                                    setForm({ ...form, name: e.target.value })
                                }
                                placeholder="Contoh: Industrial IoT & Energi"
                                required
                            />
                            <Input
                                label="Category Name (English - Opsional)"
                                value={form.name_en}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        name_en: e.target.value,
                                    })
                                }
                                placeholder="Contoh: Industrial IoT & Energy"
                            />
                            <Input
                                label="Urutan Tampil"
                                type="number"
                                min="0"
                                value={form.sort_order}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        sort_order: e.target.value,
                                    })
                                }
                            />

                            {formError && (
                                <p className="text-sm text-red-600">
                                    {formError}
                                </p>
                            )}

                            <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => setIsModalOpen(false)}
                                >
                                    Batal
                                </Button>
                                <Button type="submit" disabled={submitting}>
                                    {submitting ? 'Menyimpan...' : 'Simpan'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}