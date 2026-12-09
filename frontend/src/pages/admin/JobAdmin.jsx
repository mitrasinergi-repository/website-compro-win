import { useEffect, useState } from 'react';
import {
    Briefcase,
    Calendar,
    Eye,
    MapPin,
    Pencil,
    Plus,
    Trash2,
    X,
} from 'lucide-react';
import apiClient from '../../api/client';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const emptyForm = {
    title: '',
    title_en: '',
    departments: '',
    departments_en: '',
    employment_type: 'Penuh Waktu',
    employment_type_en: 'Full-Time',
    location: '',
    location_en: '',
    expires_at: '',
    specifications_text: '',
    specifications_en_text: '',
    is_active: true,
};

function isJobExpired(expiresAt) {
    if (!expiresAt) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(`${expiresAt}T00:00:00`);
    return exp < today;
}

export default function AdminJobs() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [detailJob, setDetailJob] = useState(null);

    const fetchJobs = () => {
        setLoading(true);
        apiClient
            .get('/admin/jobs')
            .then((res) => setJobs(res?.data || []))
            .catch(() => {})
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const openCreate = () => {
        setEditingId(null);
        setForm(emptyForm);
        setError('');
        setModalOpen(true);
    };

    const openEdit = (job) => {
        setEditingId(job.id);
        setForm({
            title: job.title || '',
            title_en: job.title_en || '',
            departments: job.departments || '',
            departments_en: job.departments_en || '',
            employment_type: job.employment_type || 'Penuh Waktu',
            employment_type_en: job.employment_type_en || 'Full-Time',
            location: job.location || '',
            location_en: job.location_en || '',
            expires_at: job.expires_at || '',
            specifications_text: Array.isArray(job.specifications)
                ? job.specifications.join('\n')
                : '',
            specifications_en_text: Array.isArray(job.specifications_en)
                ? job.specifications_en.join('\n')
                : '',
            is_active: Boolean(job.is_active),
        });
        setError('');
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        const toLines = (text) =>
            text
                .split(/\r?\n/)
                .map((line) => line.trim())
                .filter(Boolean);

        const specsEnArray = toLines(form.specifications_en_text);

        const payload = {
            title: form.title,
            title_en: form.title_en || null,
            departments: form.departments || null,
            departments_en: form.departments_en || null,
            employment_type: form.employment_type,
            employment_type_en: form.employment_type_en || null,
            location: form.location,
            location_en: form.location_en || null,
            expires_at: form.expires_at || null,
            specifications: toLines(form.specifications_text),
            specifications_en: specsEnArray.length > 0 ? specsEnArray : null,
            is_active: form.is_active,
        };

        try {
            if (editingId) {
                await apiClient.put(`/admin/jobs/${editingId}`, payload);
            } else {
                await apiClient.post('/admin/jobs', payload);
            }
            setModalOpen(false);
            fetchJobs();
        } catch (err) {
            setError(err.message || 'Gagal menyimpan data lowongan.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (job) => {
        if (!window.confirm(`Hapus lowongan "${job.title}"?`)) return;
        try {
            await apiClient.delete(`/admin/jobs/${job.id}`);
            fetchJobs();
        } catch (err) {
            alert(err.message || 'Gagal menghapus lowongan.');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Manajemen Job
                    </h1>
                    <p className="text-xs text-slate-500">
                        Kelola daftar lowongan kerja dwibahasa (ID & EN), tenggat waktu, dan spesifikasi posisi.
                    </p>
                </div>

                <Button onClick={openCreate} className="gap-1.5">
                    <Plus className="h-4 w-4" />
                    <span>Tambah Job</span>
                </Button>
            </div>

            {/* Tabel Data Job */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                        <tr>
                            <th className="px-4 py-3.5">Posisi (ID / EN)</th>
                            <th className="px-4 py-3.5">Departemen</th>
                            <th className="px-4 py-3.5">Tipe & Lokasi</th>
                            <th className="px-4 py-3.5">Tenggat Waktu</th>
                            <th className="px-4 py-3.5">Status</th>
                            <th className="px-4 py-3.5 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-4 py-8 text-center text-slate-400"
                                >
                                    Memuat data...
                                </td>
                            </tr>
                        ) : jobs.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-4 py-8 text-center text-slate-400"
                                >
                                    Belum ada data lowongan.
                                </td>
                            </tr>
                        ) : (
                            jobs.map((job) => {
                                const expired = isJobExpired(job.expires_at);
                                const hasEn = Boolean(
                                    job.title_en ||
                                        (job.specifications_en || []).length > 0,
                                );

                                return (
                                    <tr
                                        key={job.id}
                                        className="hover:bg-slate-50/60"
                                    >
                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center gap-2 font-semibold text-slate-900">
                                                <span>{job.title}</span>
                                                {hasEn && (
                                                    <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                                                        EN
                                                    </span>
                                                )}
                                            </div>
                                            {job.title_en && (
                                                <div className="text-xs italic text-slate-500">
                                                    {job.title_en}
                                                </div>
                                            )}
                                            <div className="text-xs text-slate-400">
                                                {(job.specifications || []).length}{' '}
                                                poin ID
                                                {hasEn
                                                    ? ` • ${(job.specifications_en || []).length} poin EN`
                                                    : ''}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3.5 text-slate-600">
                                            <div>{job.departments || '-'}</div>
                                            {job.departments_en && (
                                                <div className="text-xs italic text-slate-400">
                                                    {job.departments_en}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3.5 text-slate-600">
                                            <div>
                                                {job.location}
                                                {job.location_en
                                                    ? ` / ${job.location_en}`
                                                    : ''}
                                            </div>
                                            <div className="text-xs text-slate-400">
                                                {job.employment_type}
                                                {job.employment_type_en
                                                    ? ` / ${job.employment_type_en}`
                                                    : ''}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3.5 text-slate-600">
                                            {job.expires_at ? (
                                                <span
                                                    className={
                                                        expired
                                                            ? 'font-medium text-red-600'
                                                            : 'text-slate-700'
                                                    }
                                                >
                                                    {job.expires_at}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-slate-400">
                                                    Tanpa batas
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            {expired ? (
                                                <span className="inline-flex rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">
                                                    Kedaluwarsa
                                                </span>
                                            ) : job.is_active ? (
                                                <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                                                    Aktif
                                                </span>
                                            ) : (
                                                <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                                                    Nonaktif
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setDetailJob(job)
                                                    }
                                                    title="Lihat Detail Spesifikasi"
                                                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-emerald-700"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(job)}
                                                    title="Edit"
                                                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(job)
                                                    }
                                                    title="Hapus"
                                                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-red-600"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal Form Tambah / Edit (2 Kolom Bersebelahan: ID di Kiri, EN di Kanan) */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-900">
                                {editingId
                                    ? 'Edit Lowongan'
                                    : 'Tambah Lowongan Baru'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                {/* KOLOM KIRI: BAHASA INDONESIA */}
                                <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                                    <div className="border-b border-slate-200 pb-2 text-xs font-bold tracking-wider text-slate-700 uppercase">
                                        Bahasa Indonesia (ID) *
                                    </div>

                                    <Input
                                        label="Nama Posisi / Judul (ID) *"
                                        placeholder="Contoh: Teknisi Fiber Optik"
                                        value={form.title}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                title: e.target.value,
                                            })
                                        }
                                        required
                                    />

                                    <Input
                                        label="Departemen (ID)"
                                        placeholder="Contoh: Departemen Teknik"
                                        value={form.departments}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                departments: e.target.value,
                                            })
                                        }
                                    />

                                    <label className="block space-y-1.5">
                                        <span className="block text-sm font-medium text-slate-700">
                                            Tipe Pekerjaan (ID) *
                                        </span>
                                        <select
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                                            value={form.employment_type}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    employment_type:
                                                        e.target.value,
                                                })
                                            }
                                        >
                                            <option value="Penuh Waktu">
                                                Penuh Waktu
                                            </option>
                                            <option value="Kontrak">
                                                Kontrak
                                            </option>
                                            <option value="Paruh Waktu">
                                                Paruh Waktu
                                            </option>
                                            <option value="Magang">
                                                Magang
                                            </option>
                                        </select>
                                    </label>

                                    <Input
                                        label="Lokasi Penempatan (ID) *"
                                        placeholder="Contoh: Wonogiri, Jawa Tengah"
                                        value={form.location}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                location: e.target.value,
                                            })
                                        }
                                        required
                                    />

                                    <label className="block space-y-1.5">
                                        <span className="block text-sm font-medium text-slate-700">
                                            Spesifikasi (ID) * (1 baris = 1 poin)
                                        </span>
                                        <textarea
                                            rows={5}
                                            placeholder={
                                                'Pendidikan Minimal SMA/SMK Sederajat.\nPengalaman kerja min. 1 tahun di bidang komunikasi & fiber optic.'
                                            }
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                                            value={form.specifications_text}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    specifications_text:
                                                        e.target.value,
                                                })
                                            }
                                            required
                                        />
                                    </label>
                                </div>

                                {/* KOLOM KANAN: ENGLISH */}
                                <div className="space-y-4 rounded-xl border border-blue-100 bg-blue-50/30 p-4">
                                    <div className="border-b border-blue-100 pb-2 text-xs font-bold tracking-wider text-blue-800 uppercase">
                                        English (EN)
                                    </div>

                                    <Input
                                        label="Job Title (EN)"
                                        placeholder="e.g. Fiber Optic Technician"
                                        value={form.title_en}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                title_en: e.target.value,
                                            })
                                        }
                                    />

                                    <Input
                                        label="Department (EN)"
                                        placeholder="e.g. Engineering Department"
                                        value={form.departments_en}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                departments_en:
                                                    e.target.value,
                                            })
                                        }
                                    />

                                    <label className="block space-y-1.5">
                                        <span className="block text-sm font-medium text-slate-700">
                                            Employment Type (EN)
                                        </span>
                                        <select
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                                            value={form.employment_type_en}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    employment_type_en:
                                                        e.target.value,
                                                })
                                            }
                                        >
                                            <option value="Full-Time">
                                                Full-Time
                                            </option>
                                            <option value="Contract">
                                                Contract
                                            </option>
                                            <option value="Part-Time">
                                                Part-Time
                                            </option>
                                            <option value="Internship">
                                                Internship
                                            </option>
                                        </select>
                                    </label>

                                    <Input
                                        label="Location (EN)"
                                        placeholder="e.g. Wonogiri, Central Java"
                                        value={form.location_en}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                location_en: e.target.value,
                                            })
                                        }
                                    />

                                    <label className="block space-y-1.5">
                                        <span className="block text-sm font-medium text-slate-700">
                                            Specifications (EN) (1 line = 1 point)
                                        </span>
                                        <textarea
                                            rows={5}
                                            placeholder={
                                                'Minimum High School / Vocational High School Diploma.\nAt least 1 year of experience in telecommunications & fiber optics.'
                                            }
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                                            value={form.specifications_en_text}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    specifications_en_text:
                                                        e.target.value,
                                                })
                                            }
                                        />
                                    </label>
                                </div>
                            </div>

                            {/* Pengaturan Umum */}
                            <div className="flex flex-wrap items-end justify-between gap-4 border-t border-slate-200 pt-4">
                                <div className="w-full sm:w-64">
                                    <Input
                                        label="Tenggat Waktu Tayang (Opsional)"
                                        type="date"
                                        value={form.expires_at}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                expires_at: e.target.value,
                                            })
                                        }
                                    />
                                </div>

                                <label className="flex items-center gap-2.5 pb-2 text-sm text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={form.is_active}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                is_active: e.target.checked,
                                            })
                                        }
                                        className="h-4 w-4 rounded border-slate-300 text-blue-600"
                                    />
                                    <span>Status Aktif</span>
                                </label>
                            </div>

                            {error && (
                                <p className="text-sm text-red-600">{error}</p>
                            )}

                            <div className="flex justify-end gap-2 pt-2">
                                <Button
                                    variant="secondary"
                                    onClick={() => setModalOpen(false)}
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

            {/* Modal Lihat Detail Spesifikasi (ID & EN Bersebelahan) */}
            {detailJob && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
                    onClick={() => setDetailJob(null)}
                >
                    <div
                        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-8 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setDetailJob(null)}
                            className="absolute top-6 right-6 rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        {detailJob.expires_at && (
                            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                                <Calendar className="h-3.5 w-3.5" />
                                <span>Batas Tayang: {detailJob.expires_at}</span>
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            {/* Detail Bahasa Indonesia */}
                            <div className="rounded-2xl border border-slate-200 p-5">
                                <div className="mb-3 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                    Bahasa Indonesia (ID)
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e6efe9]">
                                        <Briefcase className="h-6 w-6 text-[#43765a]" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-[#3c7356]">
                                            {detailJob.title}
                                        </h3>
                                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-700">
                                            <MapPin className="h-3.5 w-3.5 text-slate-900" />
                                            <span>{detailJob.location}</span>
                                            <span className="text-slate-300">|</span>
                                            <span>{detailJob.employment_type}</span>
                                        </div>
                                    </div>
                                </div>
                                <hr className="my-4 border-slate-200" />
                                <h4 className="mb-2 text-sm font-semibold text-slate-900">
                                    Spesifikasi
                                </h4>
                                <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
                                    {(detailJob.specifications || []).map(
                                        (item, idx) => (
                                            <li key={idx}>{item}</li>
                                        ),
                                    )}
                                </ul>
                            </div>

                            {/* Detail English */}
                            <div className="rounded-2xl border border-blue-100 bg-blue-50/20 p-5">
                                <div className="mb-3 text-[11px] font-bold tracking-wider text-blue-600 uppercase">
                                    English (EN)
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e6efe9]">
                                        <Briefcase className="h-6 w-6 text-[#43765a]" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-[#3c7356]">
                                            {detailJob.title_en || '-'}
                                        </h3>
                                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-700">
                                            <MapPin className="h-3.5 w-3.5 text-slate-900" />
                                            <span>
                                                {detailJob.location_en || '-'}
                                            </span>
                                            <span className="text-slate-300">|</span>
                                            <span>
                                                {detailJob.employment_type_en ||
                                                    '-'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <hr className="my-4 border-blue-100" />
                                <h4 className="mb-2 text-sm font-semibold text-slate-900">
                                    Specifications
                                </h4>
                                {(detailJob.specifications_en || []).length >
                                0 ? (
                                    <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
                                        {detailJob.specifications_en.map(
                                            (item, idx) => (
                                                <li key={idx}>{item}</li>
                                            ),
                                        )}
                                    </ul>
                                ) : (
                                    <p className="text-xs italic text-slate-400">
                                        Belum ada spesifikasi bahasa Inggris.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}