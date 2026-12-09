import { useEffect, useMemo, useState } from 'react';
import {
    Eye,
    Mail,
    MailOpen,
    Search,
    Send,
    Trash2,
    X,
} from 'lucide-react';
import apiClient from '../../api/client';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

export default function AdminMessages() {
    const [messages, setMessages] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'unread' | 'read'
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [selectedMessage, setSelectedMessage] = useState(null);

    const fetchMessages = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.get('/admin/message');
            setMessages(res?.messages || []);
            setUnreadCount(res?.unread_count ?? 0);
        } catch (err) {
            setError(err.message || 'Gagal memuat pesan masuk.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
    }, []);

    const filteredMessages = useMemo(() => {
        const q = search.trim().toLowerCase();
        return messages.filter((m) => {
            if (filterStatus === 'unread' && m.is_read) return false;
            if (filterStatus === 'read' && !m.is_read) return false;
            if (!q) return true;
            return (
                m.name?.toLowerCase().includes(q) ||
                m.email?.toLowerCase().includes(q) ||
                m.subject?.toLowerCase().includes(q) ||
                m.message?.toLowerCase().includes(q)
            );
        });
    }, [messages, search, filterStatus]);

    const handleOpenDetail = async (item) => {
        setSelectedMessage(item);
        if (!item.is_read) {
            try {
                await apiClient.get(`/admin/message/get_by_id?id=${item.id}`);
                setMessages((prev) =>
                    prev.map((m) =>
                        m.id === item.id ? { ...m, is_read: true } : m,
                    ),
                );
                setUnreadCount((prev) => Math.max(0, prev - 1));
                setSelectedMessage({ ...item, is_read: true });
            } catch {
                // Abaikan jika gagal update status otomatis
            }
        }
    };

    const handleToggleRead = async (item) => {
        try {
            const res = await apiClient.post('/admin/message/mark_read', {
                id: item.id,
                is_read: !item.is_read,
            });
            const updatedRead = Boolean(res?.is_read);
            setMessages((prev) =>
                prev.map((m) =>
                    m.id === item.id ? { ...m, is_read: updatedRead } : m,
                ),
            );
            setUnreadCount((prev) =>
                updatedRead ? Math.max(0, prev - 1) : prev + 1,
            );
            if (selectedMessage?.id === item.id) {
                setSelectedMessage({ ...selectedMessage, is_read: updatedRead });
            }
        } catch (err) {
            alert(err.message || 'Gagal mengubah status pesan.');
        }
    };

    const handleDelete = async (item) => {
        if (!window.confirm(`Hapus pesan dari "${item.name}"?`)) return;
        try {
            await apiClient.post('/admin/message/delete', { id: item.id });
            if (selectedMessage?.id === item.id) {
                setSelectedMessage(null);
            }
            await fetchMessages();
        } catch (err) {
            alert(err.message || 'Gagal menghapus pesan.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-xl font-bold text-slate-800">
                            Kotak Masuk (Message)
                        </h1>
                        {unreadCount > 0 && (
                            <span className="rounded-full bg-blue-800 px-2.5 py-0.5 text-xs font-semibold text-white">
                                {unreadCount} Belum Dibaca
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-slate-500">
                        Daftar pesan dan pertanyaan yang dikirim pengunjung dari
                        halaman kontak website.
                    </p>
                </div>
            </div>

            <Card>
                {/* Filter & Pencarian */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="relative w-full max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari pengirim, email, subjek..."
                            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-600 focus:outline-none"
                        />
                    </div>

                    <div className="flex items-center gap-1.5 rounded-lg bg-slate-100 p-1 text-xs font-medium">
                        {[
                            { key: 'all', label: `Semua (${messages.length})` },
                            {
                                key: 'unread',
                                label: `Belum Dibaca (${unreadCount})`,
                            },
                            {
                                key: 'read',
                                label: `Sudah Dibaca (${messages.length - unreadCount})`,
                            },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setFilterStatus(tab.key)}
                                className={`rounded-md px-3 py-1.5 transition ${
                                    filterStatus === tab.key
                                        ? 'bg-white text-blue-800 shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <p className="py-8 text-center text-sm text-slate-500">
                        Memuat pesan masuk...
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
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Pengirim</th>
                                    <th className="px-4 py-3">Subjek & Isi</th>
                                    <th className="px-4 py-3">Waktu</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {filteredMessages.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-8 text-center text-slate-500"
                                        >
                                            Tidak ada pesan ditemukan.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredMessages.map((item) => (
                                        <tr
                                            key={item.id}
                                            onClick={() =>
                                                handleOpenDetail(item)
                                            }
                                            className={`cursor-pointer transition hover:bg-slate-50 ${
                                                !item.is_read
                                                    ? 'bg-blue-50/40 font-medium'
                                                    : ''
                                            }`}
                                        >
                                            <td className="px-4 py-3">
                                                {item.is_read ? (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
                                                        <MailOpen className="h-3 w-3" />
                                                        Dibaca
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                                                        <Mail className="h-3 w-3" />
                                                        Baru
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="text-slate-800">
                                                    {item.name}
                                                </div>
                                                <div className="text-xs font-normal text-slate-500">
                                                    {item.email}
                                                </div>
                                            </td>
                                            <td className="max-w-md px-4 py-3">
                                                <div className="truncate text-slate-800">
                                                    {item.subject}
                                                </div>
                                                <div className="truncate text-xs font-normal text-slate-500">
                                                    {item.message}
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-xs font-normal text-slate-500">
                                                {item.created_at}
                                            </td>
                                            <td
                                                className="px-4 py-3 text-right"
                                                onClick={(e) =>
                                                    e.stopPropagation()
                                                }
                                            >
                                                <div className="inline-flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleOpenDetail(
                                                                item,
                                                            )
                                                        }
                                                        className="rounded p-1.5 text-blue-600 hover:bg-blue-50"
                                                        title="Lihat Detail"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleToggleRead(
                                                                item,
                                                            )
                                                        }
                                                        className="rounded p-1.5 text-slate-600 hover:bg-slate-100"
                                                        title={
                                                            item.is_read
                                                                ? 'Tandai Belum Dibaca'
                                                                : 'Tandai Sudah Dibaca'
                                                        }
                                                    >
                                                        {item.is_read ? (
                                                            <Mail className="h-4 w-4" />
                                                        ) : (
                                                            <MailOpen className="h-4 w-4" />
                                                        )}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(item)
                                                        }
                                                        className="rounded p-1.5 text-red-600 hover:bg-red-50"
                                                        title="Hapus Pesan"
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

            {/* Modal Detail Pesan */}
            {selectedMessage && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-start justify-between border-b border-slate-200 pb-3">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-800">
                                    {selectedMessage.subject}
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Diterima pada {selectedMessage.created_at}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedMessage(null)}
                                className="text-slate-400 hover:text-slate-600"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-3 rounded-lg bg-slate-50 p-3.5 text-sm sm:grid-cols-2">
                                <div>
                                    <span className="block text-xs text-slate-400">
                                        Nama Pengirim
                                    </span>
                                    <span className="font-medium text-slate-800">
                                        {selectedMessage.name}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-xs text-slate-400">
                                        Alamat Email
                                    </span>
                                    <a
                                        href={`mailto:${selectedMessage.email}`}
                                        className="font-medium text-blue-700 hover:underline"
                                    >
                                        {selectedMessage.email}
                                    </a>
                                </div>
                            </div>

                            <div>
                                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Isi Pesan
                                </span>
                                <div className="max-h-64 overflow-y-auto whitespace-pre-line rounded-lg border border-slate-200 p-4 text-sm leading-relaxed text-slate-700">
                                    {selectedMessage.message}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() =>
                                        handleToggleRead(selectedMessage)
                                    }
                                >
                                    {selectedMessage.is_read
                                        ? 'Tandai Belum Dibaca'
                                        : 'Tandai Sudah Dibaca'}
                                </Button>

                                <div className="flex items-center gap-2">
                                    <a
                                        href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(`Re: ${selectedMessage.subject}`)}`}
                                        className="inline-flex items-center gap-2 rounded-lg bg-blue-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-900"
                                    >
                                        <Send className="h-4 w-4" />
                                        <span>Balas via Email</span>
                                    </a>
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => setSelectedMessage(null)}
                                    >
                                        Tutup
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}