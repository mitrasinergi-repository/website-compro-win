import { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import apiClient from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';

const INITIAL_FORM = {
    name: '',
    username: '',
    password: '',
    group_id: '',
    phone: '',
    is_active: true,
    photo: null,
};

export default function AdminUsers() {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [groups, setGroups] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [form, setForm] = useState(INITIAL_FORM);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');

    const fetchUsers = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.get('/admin/users');
            setUsers(res?.users || []);
            setGroups(res?.groups || []);
        } catch (err) {
            setError(err.message || 'Gagal memuat data user.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return users;
        return users.filter(
            (u) =>
                u.name?.toLowerCase().includes(q) ||
                u.username?.toLowerCase().includes(q) ||
                u.group_name?.toLowerCase().includes(q),
        );
    }, [users, search]);

    const openAddModal = () => {
        setEditingItem(null);
        setForm({
            ...INITIAL_FORM,
            group_id: groups[0] ? String(groups[0].id) : '',
        });
        setPreviewUrl(null);
        setFormError('');
        setIsModalOpen(true);
    };

    const openEditModal = (item) => {
        setEditingItem(item);
        setForm({
            name: item.name || '',
            username: item.username || '',
            password: '',
            group_id: item.group_id ? String(item.group_id) : '',
            phone: item.phone && item.phone !== '-' ? item.phone : '',
            is_active: Boolean(item.is_active),
            photo: null,
        });
        setPreviewUrl(item.photo || null);
        setFormError('');
        setIsModalOpen(true);
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0] || null;
        setForm((prev) => ({ ...prev, photo: file }));
        if (file) {
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setFormError('');

        const fd = new FormData();
        if (editingItem) fd.append('id', editingItem.id);
        fd.append('name', form.name);
        fd.append('username', form.username);
        if (form.password) fd.append('password', form.password);
        fd.append('group_id', form.group_id);
        if (form.phone) fd.append('phone', form.phone);
        fd.append('is_active', form.is_active ? '1' : '0');
        if (form.photo) fd.append('photo', form.photo);

        try {
            if (editingItem) {
                await apiClient.post('/admin/users/edit', fd);
            } else {
                await apiClient.post('/admin/users/add', fd);
            }
            setIsModalOpen(false);
            await fetchUsers();
        } catch (err) {
            setFormError(err.message || 'Gagal menyimpan data user.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (item) => {
        if (!window.confirm(`Hapus user "${item.name}"?`)) return;
        try {
            await apiClient.post('/admin/users/delete', { id: item.id });
            await fetchUsers();
        } catch (err) {
            alert(err.message || 'Gagal menghapus user.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-800">
                        Manajemen Users
                    </h1>
                    <p className="text-sm text-slate-500">
                        Kelola akun administrator beserta pembagian role akses.
                    </p>
                </div>
                <Button onClick={openAddModal} className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    <span>Tambah User</span>
                </Button>
            </div>

            <Card>
                <div className="mb-4 flex items-center justify-between gap-4">
                    <div className="relative w-full max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama, username, role..."
                            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-600 focus:outline-none"
                        />
                    </div>
                </div>

                {loading ? (
                    <p className="py-8 text-center text-sm text-slate-500">
                        Memuat data user...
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
                                    <th className="px-4 py-3">Pengguna</th>
                                    <th className="px-4 py-3">Username</th>
                                    <th className="px-4 py-3">Role / Group</th>
                                    <th className="px-4 py-3">No. Telepon</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {filteredUsers.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-8 text-center text-slate-500"
                                        >
                                            Tidak ada data user ditemukan.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUsers.map((u) => (
                                        <tr
                                            key={u.id}
                                            className="hover:bg-slate-50"
                                        >
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    {u.photo ? (
                                                        <img
                                                            src={u.photo}
                                                            alt={u.name}
                                                            className="h-9 w-9 rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-800">
                                                            {u.name
                                                                ?.charAt(0)
                                                                ?.toUpperCase() ||
                                                                'U'}
                                                        </div>
                                                    )}
                                                    <span className="font-medium text-slate-800">
                                                        {u.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">
                                                {u.username}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="rounded bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                                                    {u.group_name}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">
                                                {u.phone || '-'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                        u.is_active
                                                            ? 'bg-emerald-50 text-emerald-700'
                                                            : 'bg-red-50 text-red-700'
                                                    }`}
                                                >
                                                    {u.is_active
                                                        ? 'Aktif'
                                                        : 'Nonaktif'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(u)
                                                        }
                                                        className="rounded p-1.5 text-blue-600 hover:bg-blue-50"
                                                        title="Edit"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </button>
                                                    {Number(u.id) !==
                                                        Number(
                                                            currentUser?.id,
                                                        ) && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDelete(u)
                                                            }
                                                            className="rounded p-1.5 text-red-600 hover:bg-red-50"
                                                            title="Hapus"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    )}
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

            {/* Modal Tambah / Edit User */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                            <h2 className="text-lg font-semibold text-slate-800">
                                {editingItem ? 'Edit User' : 'Tambah User'}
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
                                label="Nama Lengkap"
                                value={form.name}
                                onChange={(e) =>
                                    setForm({ ...form, name: e.target.value })
                                }
                                required
                            />

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Input
                                    label="Username"
                                    value={form.username}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            username: e.target.value,
                                        })
                                    }
                                    required
                                />
                                <Input
                                    label={
                                        editingItem
                                            ? 'Password Baru (Opsional)'
                                            : 'Password'
                                    }
                                    type="password"
                                    value={form.password}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            password: e.target.value,
                                        })
                                    }
                                    placeholder={
                                        editingItem
                                            ? 'Kosongkan jika tetap'
                                            : 'Minimal 6 karakter'
                                    }
                                    required={!editingItem}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Role / User Group
                                    </label>
                                    <select
                                        value={form.group_id}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                group_id: e.target.value,
                                            })
                                        }
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                                    >
                                        <option value="">
                                            -- Pilih Group --
                                        </option>
                                        {groups.map((g) => (
                                            <option key={g.id} value={g.id}>
                                                {g.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <Input
                                    label="No. Telepon"
                                    value={form.phone}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            phone: e.target.value,
                                        })
                                    }
                                    placeholder="0812..."
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Foto Profil (Opsional)
                                </label>
                                <div className="flex items-center gap-3">
                                    {previewUrl && (
                                        <img
                                            src={previewUrl}
                                            alt="Preview"
                                            className="h-12 w-12 rounded-full object-cover"
                                        />
                                    )}
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={handleFileChange}
                                        className="text-sm text-slate-600"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    id="user_is_active"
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
                                    htmlFor="user_is_active"
                                    className="text-sm font-medium text-slate-700"
                                >
                                    Akun Aktif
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