import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import apiClient from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';

const INITIAL_FORM = {
    title: '',
    route: '',
    icon: 'fas fa-circle',
    is_dropdown: false,
    parent_id: '',
    sort_order: 1,
    is_active: true,
};

export default function AdminMenus() {
    const { refreshMe } = useAuth();
    const [menus, setMenus] = useState([]);
    const [parentOptions, setParentOptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [form, setForm] = useState(INITIAL_FORM);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');

    const fetchMenus = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.get('/admin/menus');
            setMenus(res?.menus || []);
            setParentOptions(res?.parent_options || []);
        } catch (err) {
            setError(err.message || 'Gagal memuat data menu.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMenus();
    }, []);

    const openAddModal = () => {
        setEditingItem(null);
        setForm(INITIAL_FORM);
        setFormError('');
        setIsModalOpen(true);
    };

    const openEditModal = (item) => {
        setEditingItem(item);
        setForm({
            title: item.title || '',
            route: item.route || '',
            icon: item.icon || '',
            is_dropdown: Boolean(item.is_dropdown),
            parent_id: item.parent_id ? String(item.parent_id) : '',
            sort_order: item.sort_order ?? 0,
            is_active: item.is_active !== undefined ? Boolean(item.is_active) : true,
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
            title: form.title,
            route: form.is_dropdown ? null : form.route || null,
            icon: form.icon || null,
            is_dropdown: Boolean(form.is_dropdown),
            parent_id:
                !form.is_dropdown && form.parent_id
                    ? Number(form.parent_id)
                    : null,
            sort_order: Number(form.sort_order) || 0,
            is_active: Boolean(form.is_active),
        };

        try {
            if (editingItem) {
                await apiClient.post('/admin/menus/edit', payload);
            } else {
                await apiClient.post('/admin/menus/add', payload);
            }
            setIsModalOpen(false);
            await fetchMenus();
            await refreshMe();
        } catch (err) {
            setFormError(err.message || 'Gagal menyimpan menu.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (item) => {
        if (!window.confirm(`Hapus menu "${item.title}"?`)) return;
        try {
            await apiClient.post('/admin/menus/delete', { id: item.id });
            await fetchMenus();
            await refreshMe();
        } catch (err) {
            alert(err.message || 'Gagal menghapus menu.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-800">
                        Manajemen Menu
                    </h1>
                    <p className="text-sm text-slate-500">
                        Atur struktur navigasi menu utama dan sub-menu sidebar admin.
                    </p>
                </div>
                <Button onClick={openAddModal} className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    <span>Tambah Menu</span>
                </Button>
            </div>

            <Card>
                {loading ? (
                    <p className="py-8 text-center text-sm text-slate-500">
                        Memuat data menu...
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
                                    <th className="px-4 py-3">Judul Menu</th>
                                    <th className="px-4 py-3">Route / Path</th>
                                    <th className="px-4 py-3">Tipe</th>
                                    <th className="px-4 py-3">Urutan</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {menus.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-8 text-center text-slate-500"
                                        >
                                            Belum ada data menu.
                                        </td>
                                    </tr>
                                ) : (
                                    menus.map((parent) => (
                                        <MenuRows
                                            key={parent.id}
                                            menu={parent}
                                            onEdit={openEditModal}
                                            onDelete={handleDelete}
                                        />
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Modal Tambah / Edit Menu */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                            <h2 className="text-lg font-semibold text-slate-800">
                                {editingItem ? 'Edit Menu' : 'Tambah Menu'}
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
                                label="Judul Menu"
                                value={form.title}
                                onChange={(e) =>
                                    setForm({ ...form, title: e.target.value })
                                }
                                placeholder="Contoh: Manajemen User"
                                required
                            />

                            <div className="flex items-center gap-2">
                                <input
                                    id="is_dropdown"
                                    type="checkbox"
                                    checked={form.is_dropdown}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            is_dropdown: e.target.checked,
                                        })
                                    }
                                    className="h-4 w-4 rounded border-slate-300"
                                />
                                <label
                                    htmlFor="is_dropdown"
                                    className="text-sm font-medium text-slate-700"
                                >
                                    Menu Induk (Dropdown / Memiliki Sub-menu)
                                </label>
                            </div>

                            {!form.is_dropdown && (
                                <>
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-slate-700">
                                            Menu Induk (Opsional)
                                        </label>
                                        <select
                                            value={form.parent_id}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    parent_id: e.target.value,
                                                })
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                                        >
                                            <option value="">
                                                -- Menu Utama (Tanpa Induk) --
                                            </option>
                                            {parentOptions
                                                .filter(
                                                    (opt) =>
                                                        !editingItem ||
                                                        opt.id !== editingItem.id,
                                                )
                                                .map((opt) => (
                                                    <option
                                                        key={opt.id}
                                                        value={opt.id}
                                                    >
                                                        {opt.title}
                                                    </option>
                                                ))}
                                        </select>
                                    </div>

                                    <Input
                                        label="Route / Permission Key"
                                        value={form.route}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                route: e.target.value,
                                            })
                                        }
                                        placeholder="Contoh: users, usergroup, menus, jobs"
                                    />
                                </>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    label="Icon Class"
                                    value={form.icon}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            icon: e.target.value,
                                        })
                                    }
                                    placeholder="fas fa-users"
                                />
                                <Input
                                    label="Urutan (Sort Order)"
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
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    id="menu_is_active"
                                    type="checkbox"
                                    checked={form.is_active}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            is_active: e.target.checked,
                                        })
                                    }
                                    className="h-4 w-4 rounded border-slate-300"
                                />
                                <label
                                    htmlFor="menu_is_active"
                                    className="text-sm font-medium text-slate-700"
                                >
                                    Menu Aktif
                                </label>
                            </div>

                            {formError && (
                                <p className="text-sm text-red-600">
                                    {formError}
                                </p>
                            )}

                            <div className="flex justify-end gap-2 pt-2">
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

function MenuRows({ menu, onEdit, onDelete }) {
    const children = menu.children || [];
    return (
        <>
            <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-800">
                    {menu.title}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-slate-600">
                    {menu.route || '-'}
                </td>
                <td className="px-4 py-3">
                    {menu.is_dropdown ? (
                        <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                            Dropdown
                        </span>
                    ) : (
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                            Menu Utama
                        </span>
                    )}
                </td>
                <td className="px-4 py-3 text-slate-600">{menu.sort_order}</td>
                <td className="px-4 py-3">
                    <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            menu.is_active
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-red-50 text-red-700'
                        }`}
                    >
                        {menu.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                </td>
                <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => onEdit(menu)}
                            className="rounded p-1.5 text-blue-600 hover:bg-blue-50"
                            title="Edit"
                        >
                            <Pencil className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => onDelete(menu)}
                            className="rounded p-1.5 text-red-600 hover:bg-red-50"
                            title="Hapus"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>
                </td>
            </tr>
            {children.map((sub) => (
                <tr key={sub.id} className="bg-slate-50/50 hover:bg-slate-50">
                    <td className="py-2.5 pl-10 pr-4 text-slate-700">
                        <span className="mr-2 text-slate-400">↳</span>
                        {sub.title}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-slate-600">
                        {sub.route || '-'}
                    </td>
                    <td className="px-4 py-2.5">
                        <span className="rounded bg-amber-50 px-2 py-0.5 text-xs text-amber-700">
                            Sub-menu
                        </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">
                        {sub.sort_order}
                    </td>
                    <td className="px-4 py-2.5">
                        <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                sub.is_active
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-red-50 text-red-700'
                            }`}
                        >
                            {sub.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => onEdit(sub)}
                                className="rounded p-1.5 text-blue-600 hover:bg-blue-50"
                                title="Edit"
                            >
                                <Pencil className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => onDelete(sub)}
                                className="rounded p-1.5 text-red-600 hover:bg-red-50"
                                title="Hapus"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    </td>
                </tr>
            ))}
        </>
    );
}