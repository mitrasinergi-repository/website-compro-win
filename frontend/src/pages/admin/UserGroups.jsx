import { useEffect, useState } from 'react';
import { Pencil, Plus, Shield, Trash2, X } from 'lucide-react';
import apiClient from '../../api/client';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';

export default function AdminUserGroups() {
    const [groups, setGroups] = useState([]);
    const [groupedPermissions, setGroupedPermissions] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [selectedPermissions, setSelectedPermissions] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');

    const fetchData = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.get('/admin/usergroup');
            setGroups(res?.groups || []);
            setGroupedPermissions(res?.permissions || {});
        } catch (err) {
            setError(err.message || 'Gagal memuat data User Group.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const openAddModal = () => {
        setEditingItem(null);
        setName('');
        setDescription('');
        setSelectedPermissions([]);
        setFormError('');
        setIsModalOpen(true);
    };

    const openEditModal = async (group) => {
        setEditingItem(group);
        setName(group.name || '');
        setDescription(group.description || '');
        setSelectedPermissions([]);
        setFormError('');
        setIsModalOpen(true);

        try {
            const res = await apiClient.get(
                `/admin/usergroup/get_by_id?id=${group.id}`,
            );
            setSelectedPermissions(res?.permission_ids || []);
        } catch (err) {
            setFormError(err.message || 'Gagal memuat detail hak akses.');
        }
    };

    const togglePermission = (permId) => {
        setSelectedPermissions((prev) =>
            prev.includes(permId)
                ? prev.filter((id) => id !== permId)
                : [...prev, permId],
        );
    };

    const toggleModuleAll = (perms) => {
        const ids = perms.map((p) => p.id);
        const allChecked = ids.every((id) => selectedPermissions.includes(id));
        if (allChecked) {
            setSelectedPermissions((prev) =>
                prev.filter((id) => !ids.includes(id)),
            );
        } else {
            setSelectedPermissions((prev) =>
                Array.from(new Set([...prev, ...ids])),
            );
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setFormError('');

        const payload = {
            ...(editingItem ? { id: editingItem.id } : {}),
            name,
            description,
            permission_ids: selectedPermissions,
        };

        try {
            if (editingItem) {
                await apiClient.post('/admin/usergroup/edit', payload);
            } else {
                await apiClient.post('/admin/usergroup/add', payload);
            }
            setIsModalOpen(false);
            await fetchData();
        } catch (err) {
            setFormError(err.message || 'Gagal menyimpan User Group.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (group) => {
        if (!window.confirm(`Hapus group "${group.name}"?`)) return;
        try {
            await apiClient.post('/admin/usergroup/delete', { id: group.id });
            await fetchData();
        } catch (err) {
            alert(err.message || 'Gagal menghapus User Group.');
        }
    };

    const moduleEntries = Object.entries(groupedPermissions);

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-800">
                        User Group & Hak Akses
                    </h1>
                    <p className="text-sm text-slate-500">
                        Kelola role pengguna beserta izin akses fitur per modul.
                    </p>
                </div>
                <Button onClick={openAddModal} className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    <span>Tambah Group</span>
                </Button>
            </div>

            <Card>
                {loading ? (
                    <p className="py-8 text-center text-sm text-slate-500">
                        Memuat data user group...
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
                                    <th className="px-4 py-3">Nama Group</th>
                                    <th className="px-4 py-3">Deskripsi</th>
                                    <th className="px-4 py-3">Jumlah User</th>
                                    <th className="px-4 py-3">Total Izin</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {groups.map((g) => (
                                    <tr key={g.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-3 font-semibold text-slate-800">
                                            <div className="flex items-center gap-2">
                                                <Shield className="h-4 w-4 text-blue-700" />
                                                <span>{g.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">
                                            {g.description || '-'}
                                        </td>
                                        <td className="px-4 py-3 text-slate-700">
                                            {g.users_count ?? 0} user
                                        </td>
                                        <td className="px-4 py-3 text-slate-700">
                                            {Number(g.id) === 1
                                                ? 'Semua Akses'
                                                : `${g.permissions_count ?? 0} route`}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditModal(g)
                                                    }
                                                    className="rounded p-1.5 text-blue-600 hover:bg-blue-50"
                                                    title="Edit"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                                {Number(g.id) !== 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(g)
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
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Modal Tambah / Edit Group & Centang Permission */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                            <h2 className="text-lg font-semibold text-slate-800">
                                {editingItem
                                    ? 'Edit User Group'
                                    : 'Tambah User Group'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="flex flex-1 flex-col space-y-4 overflow-hidden"
                        >
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Input
                                    label="Nama Group / Role"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Contoh: Editor Konten"
                                    required
                                />
                                <Input
                                    label="Deskripsi"
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                    placeholder="Keterangan singkat role"
                                />
                            </div>

                            <div className="flex-1 overflow-y-auto rounded-lg border border-slate-200 p-4">
                                <p className="mb-3 text-sm font-semibold text-slate-700">
                                    Hak Akses Modul & Endpoint
                                </p>

                                {Number(editingItem?.id) === 1 ? (
                                    <p className="rounded bg-blue-50 p-3 text-xs text-blue-800">
                                        Group Super Admin otomatis memiliki akses
                                        penuh ke seluruh modul sistem.
                                    </p>
                                ) : (
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        {moduleEntries.map(([mod, perms]) => {
                                            const allChecked = perms.every((p) =>
                                                selectedPermissions.includes(
                                                    p.id,
                                                ),
                                            );
                                            return (
                                                <div
                                                    key={mod}
                                                    className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"
                                                >
                                                    <div className="mb-2 flex items-center justify-between border-b border-slate-200 pb-1.5">
                                                        <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                                                            {mod}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                toggleModuleAll(
                                                                    perms,
                                                                )
                                                            }
                                                            className="text-xs font-medium text-blue-700 hover:underline"
                                                        >
                                                            {allChecked
                                                                ? 'Batal Semua'
                                                                : 'Pilih Semua'}
                                                        </button>
                                                    </div>

                                                    <div className="space-y-1.5">
                                                        {perms.map((perm) => (
                                                            <label
                                                                key={perm.id}
                                                                className="flex cursor-pointer items-center gap-2 text-xs text-slate-700"
                                                            >
                                                                <input
                                                                    type="checkbox"
                                                                    checked={selectedPermissions.includes(
                                                                        perm.id,
                                                                    )}
                                                                    onChange={() =>
                                                                        togglePermission(
                                                                            perm.id,
                                                                        )
                                                                    }
                                                                    className="h-3.5 w-3.5 rounded border-slate-300"
                                                                />
                                                                <span className="font-mono">
                                                                    {perm.route}
                                                                </span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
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