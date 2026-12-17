import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Building2,
    CheckCircle2,
    Edit3,
    ExternalLink,
    Image as ImageIcon,
    Plus,
    Save,
    Search,
    Trash2,
    X,
} from 'lucide-react';
import apiClient from '../../api/client';

const EMPTY_CLIENT_FORM = {
    id: null,
    name: '',
    website_url: '',
    show_on_compro: true,
    sort_order: 1,
    logo: null,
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

export default function ClientAdmin() {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Form Title & Subtitle Section Client (ID & EN)
    const [sectionForm, setSectionForm] = useState({
        title_id: '',
        title_en: '',
        description_id: '',
        description_en: '',
    });
    const [savingSection, setSavingSection] = useState(false);

    // Search Filter
    const [searchQuery, setSearchQuery] = useState('');

    // Modal Form Client
    const [modalOpen, setModalOpen] = useState(false);
    const [clientForm, setClientForm] = useState(EMPTY_CLIENT_FORM);
    const [logoPreview, setLogoPreview] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const loadAll = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const [clientRes, secRes] = await Promise.all([
                apiClient.get('/admin/client/data'),
                apiClient.get('/admin/client/section').catch(() => null),
            ]);

            const list = Array.isArray(clientRes)
                ? clientRes
                : clientRes?.data || [];
            setClients(list);

            if (secRes) {
                setSectionForm({
                    title_id: secRes.title_id || '',
                    title_en: secRes.title_en || '',
                    description_id: secRes.description_id || '',
                    description_en: secRes.description_en || '',
                });
            }
        } catch (err) {
            setError(extractErrorMessage(err, 'Gagal memuat data client.'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAll();
    }, [loadAll]);

    const filteredClients = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return clients;
        return clients.filter(
            (item) =>
                (item.name || '').toLowerCase().includes(q) ||
                (item.website_url || '').toLowerCase().includes(q)
        );
    }, [clients, searchQuery]);

    /* ── Handler Title & Subtitle Section ───────────────────────────── */
    const handleSaveSection = async (e) => {
        e.preventDefault();
        setSavingSection(true);
        setError('');
        setSuccess('');
        try {
            const res = await apiClient.post(
                '/admin/client/update_section',
                sectionForm
            );
            setSuccess(
                res?.message || 'Title & subtitle section client berhasil disimpan.'
            );
        } catch (err) {
            setError(
                extractErrorMessage(
                    err,
                    'Gagal menyimpan title & subtitle section client.'
                )
            );
        } finally {
            setSavingSection(false);
        }
    };

    /* ── Handler CRUD Logo Client ───────────────────────────────────── */
    const openCreateModal = () => {
        setError('');
        setSuccess('');
        setClientForm({
            ...EMPTY_CLIENT_FORM,
            sort_order: getNextOrder(clients),
        });
        setLogoPreview(null);
        setModalOpen(true);
    };

    const openEditModal = (item) => {
        setError('');
        setSuccess('');
        setClientForm({
            id: item.id,
            name: item.name || '',
            website_url: item.website_url || '',
            show_on_compro: Boolean(item.show_on_compro),
            sort_order: item.sort_order ?? 0,
            logo: null,
        });
        setLogoPreview(item.logo_url || null);
        setModalOpen(true);
    };

    const handleSubmitClient = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        setSuccess('');

        try {
            const fd = new FormData();
            if (clientForm.id) fd.append('id', String(clientForm.id));
            fd.append('name', clientForm.name.trim());
            if (clientForm.website_url.trim()) {
                fd.append('website_url', clientForm.website_url.trim());
            }
            fd.append('show_on_compro', clientForm.show_on_compro ? '1' : '0');
            fd.append('sort_order', String(clientForm.sort_order || 0));

            if (clientForm.logo) {
                fd.append('logo', clientForm.logo);
            }

            const endpoint = clientForm.id
                ? '/admin/client/edit'
                : '/admin/client/add';
            const res = await apiClient.post(endpoint, fd);

            setSuccess(res?.message || 'Data client berhasil disimpan.');
            setModalOpen(false);
            await loadAll();
        } catch (err) {
            setError(extractErrorMessage(err, 'Gagal menyimpan data client.'));
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteClient = async (item) => {
        if (!window.confirm(`Hapus client "${item.name}"?`)) return;
        setError('');
        setSuccess('');
        try {
            const res = await apiClient.post('/admin/client/delete', {
                id: item.id,
            });
            setSuccess(res?.message || 'Client berhasil dihapus.');
            await loadAll();
        } catch (err) {
            setError(extractErrorMessage(err, 'Gagal menghapus client.'));
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Halaman */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Manajemen Client & Mitra
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Kelola judul, sub-judul section client, serta daftar logo
                        perusahaan klien yang tampil pada website.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-800"
                >
                    <Plus className="h-4 w-4" />
                    <span>Tambah Client</span>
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

            {/* Pengaturan Title & Subtitle Section Client */}
            <form
                onSubmit={handleSaveSection}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-slate-800">
                            Title & Subtitle Section Client
                        </h2>
                        <p className="text-xs text-slate-500">
                            Ditampilkan di sisi kiri deretan logo client pada
                            halaman utama website (ID & EN).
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
                            Title (ID) *
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="Kepercayaan dari Para Pemimpin Industri"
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
                            Title (EN)
                        </label>
                        <input
                            type="text"
                            placeholder="Trusted by Industry Leaders"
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
                            Subtitle (ID)
                        </label>
                        <textarea
                            rows={2}
                            placeholder="Sebuah kehormatan bagi kami dapat bertumbuh dan mendampingi berbagai perusahaan terdepan di Indonesia."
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
                            Subtitle (EN)
                        </label>
                        <textarea
                            rows={2}
                            placeholder="It is an honor for us to grow alongside and support leading enterprises across Indonesia."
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

            {/* Daftar Client */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <Building2 className="h-4 w-4 text-emerald-700" />
                        <span>Daftar Logo Client ({clients.length})</span>
                    </div>

                    <div className="relative w-full sm:max-w-xs">
                        <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Cari nama client..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-emerald-600 focus:outline-none"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                            <tr>
                                <th className="px-4 py-3">Logo</th>
                                <th className="px-4 py-3">Nama Perusahaan</th>
                                <th className="px-4 py-3">Website</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-center">Urutan</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-8 text-center text-slate-400"
                                    >
                                        Memuat data client...
                                    </td>
                                </tr>
                            ) : filteredClients.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-8 text-center text-slate-400"
                                    >
                                        Belum ada data client.
                                    </td>
                                </tr>
                            ) : (
                                filteredClients.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="hover:bg-slate-50/70"
                                    >
                                        <td className="px-4 py-3">
                                            {item.logo_url ? (
                                                <div className="flex h-12 w-28 items-center justify-center rounded-lg border border-slate-200 bg-white p-2">
                                                    <img
                                                        src={item.logo_url}
                                                        alt={item.name}
                                                        className="max-h-full max-w-full object-contain"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="flex h-12 w-28 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                                                    <ImageIcon className="h-5 w-5" />
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-slate-800">
                                            {item.name}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-500">
                                            {item.website_url ? (
                                                <a
                                                    href={item.website_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
                                                >
                                                    <span>
                                                        {item.website_url}
                                                    </span>
                                                    <ExternalLink className="h-3 w-3" />
                                                </a>
                                            ) : (
                                                '-'
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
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
                                        <td className="px-4 py-3 text-center text-xs font-medium text-slate-600">
                                            {item.sort_order}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditModal(item)
                                                    }
                                                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                                                    title="Edit Client"
                                                >
                                                    <Edit3 className="h-4 w-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDeleteClient(item)
                                                    }
                                                    className="rounded-lg border border-red-200 p-1.5 text-red-600 transition hover:bg-red-50"
                                                    title="Hapus Client"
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

            {/* Modal Tambah / Edit Client */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                            <h3 className="text-base font-bold text-slate-800">
                                {clientForm.id
                                    ? 'Edit Client'
                                    : 'Tambah Client Baru'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmitClient}
                            className="space-y-4"
                        >
                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">
                                    Nama Client / Perusahaan *
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Contoh: Balitower"
                                    value={clientForm.name}
                                    onChange={(e) =>
                                        setClientForm({
                                            ...clientForm,
                                            name: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">
                                    Logo Client (PNG/WEBP/SVG/JPG){' '}
                                    {clientForm.id ? '' : '*'}
                                </label>
                                <input
                                    type="file"
                                    required={!clientForm.id}
                                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                    onChange={(e) => {
                                        const file =
                                            e.target.files?.[0] || null;
                                        setClientForm({
                                            ...clientForm,
                                            logo: file,
                                        });
                                        if (file) {
                                            setLogoPreview(
                                                URL.createObjectURL(file)
                                            );
                                        }
                                    }}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                />
                                {logoPreview && (
                                    <div className="mt-2 flex h-20 w-40 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-2">
                                        <img
                                            src={logoPreview}
                                            alt="Preview Logo"
                                            className="max-h-full max-w-full object-contain"
                                        />
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">
                                    Website URL (Opsional)
                                </label>
                                <input
                                    type="url"
                                    placeholder="https://www.balitower.co.id"
                                    value={clientForm.website_url}
                                    onChange={(e) =>
                                        setClientForm({
                                            ...clientForm,
                                            website_url: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                />
                            </div>

                            <div className="flex items-center justify-between gap-4 pt-1">
                                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={clientForm.show_on_compro}
                                        onChange={(e) =>
                                            setClientForm({
                                                ...clientForm,
                                                show_on_compro:
                                                    e.target.checked,
                                            })
                                        }
                                        className="rounded border-slate-300 text-emerald-700"
                                    />
                                    <span>Tampilkan di Website</span>
                                </label>

                                <div className="flex items-center gap-2">
                                    <label className="text-xs font-medium text-slate-700">
                                        Urutan:
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={clientForm.sort_order}
                                        onChange={(e) =>
                                            setClientForm({
                                                ...clientForm,
                                                sort_order: Number(
                                                    e.target.value
                                                ),
                                            })
                                        }
                                        className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                    />
                                </div>
                            </div>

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
                                    disabled={submitting}
                                    className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
                                >
                                    {submitting
                                        ? 'Menyimpan...'
                                        : 'Simpan Client'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}