import { useEffect, useState } from 'react';
import { Monitor, Smartphone, Tablet } from 'lucide-react';
import apiClient from '../../api/client';

function formatRelativeTime(dateString) {
    if (!dateString) return '';
    const diffSec = Math.round(
        (new Date(dateString).getTime() - Date.now()) / 1000,
    );
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    const absSec = Math.abs(diffSec);

    if (absSec < 60) return rtf.format(diffSec, 'second');
    if (absSec < 3600) return rtf.format(Math.round(diffSec / 60), 'minute');
    if (absSec < 86400) return rtf.format(Math.round(diffSec / 3600), 'hour');
    return rtf.format(Math.round(diffSec / 86400), 'day');
}

function BrowserBadge({ browser }) {
    const styles = {
        Chrome: 'bg-emerald-50 text-emerald-700',
        Firefox: 'bg-orange-50 text-orange-700',
        Safari: 'bg-sky-50 text-sky-700',
        Edge: 'bg-blue-50 text-blue-700',
    };

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                styles[browser] || 'bg-slate-100 text-slate-700'
            }`}
        >
            {browser || 'Unknown'}
        </span>
    );
}

function DeviceIcon({ device }) {
    if (device === 'Smartphone') {
        return <Smartphone className="h-4 w-4 text-purple-600" />;
    }
    if (device === 'Tablet') {
        return <Tablet className="h-4 w-4 text-amber-600" />;
    }
    return <Monitor className="h-4 w-4 text-blue-600" />;
}

export default function Dashboard() {
    const [data, setData] = useState({
        stats: {
            total_visits: 0,
            today_visits: 0,
            total_clients: 0,
            total_projects: 0,
            total_galleries: 0,
            total_messages: 0,
        },
        devices: {
            desktop: 0,
            smartphone: 0,
            tablet: 0,
        },
        recent_visits: [],
    });

    useEffect(() => {
        apiClient
            .get('/admin/dashboard')
            .then((res) => {
                if (res?.data) setData(res.data);
            })
            .catch(() => {});
    }, []);

    const { stats, devices, recent_visits: visits } = data;
    const totalDeviceCount =
        (devices.desktop || 0) +
        (devices.smartphone || 0) +
        (devices.tablet || 0);

    const pct = (val) =>
        totalDeviceCount > 0 ? Math.round((val / totalDeviceCount) * 100) : 0;

    return (
        <div className="space-y-6">
            {/* Baris 1: 6 Kartu Statistik */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
                <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-2xs">
                    <p className="text-xs text-slate-500">Total Kunjungan</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                        {stats.total_visits}
                    </p>
                    <p className="mt-1 text-xs font-medium text-emerald-600">
                        {stats.today_visits} hari ini
                    </p>
                </div>

                <div className="rounded-xl border border-teal-300 bg-white p-5 shadow-2xs">
                    <p className="text-xs text-slate-500">Kunjungan Hari Ini</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                        {stats.today_visits}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-2xs">
                    <p className="text-xs text-slate-500">Total Client</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                        {stats.total_clients}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-2xs">
                    <p className="text-xs text-slate-500">Total Proyek</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                        {stats.total_projects}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-2xs">
                    <p className="text-xs text-slate-500">Total Galeri</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                        {stats.total_galleries}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-2xs">
                    <p className="text-xs text-slate-500">Pesan Masuk</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                        {stats.total_messages}
                    </p>
                </div>
            </div>

            {/* Baris 2: Distribusi Perangkat Pengunjung */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-2xs">
                <h2 className="mb-4 text-sm font-semibold text-slate-800">
                    Distribusi Perangkat Pengunjung
                </h2>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-4">
                        <span className="h-3.5 w-3.5 rounded-full bg-blue-100 ring-4 ring-blue-50" />
                        <div>
                            <p className="text-xs text-slate-500">
                                Desktop / Laptop
                            </p>
                            <p className="text-base font-bold text-slate-900">
                                {devices.desktop}{' '}
                                <span className="text-xs font-normal text-slate-400">
                                    ({pct(devices.desktop)}%)
                                </span>
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-4">
                        <span className="h-3.5 w-3.5 rounded-full bg-purple-100 ring-4 ring-purple-50" />
                        <div>
                            <p className="text-xs text-slate-500">
                                Smartphone / HP
                            </p>
                            <p className="text-base font-bold text-slate-900">
                                {devices.smartphone}{' '}
                                <span className="text-xs font-normal text-slate-400">
                                    ({pct(devices.smartphone)}%)
                                </span>
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-4">
                        <span className="h-3.5 w-3.5 rounded-full bg-amber-100 ring-4 ring-amber-50" />
                        <div>
                            <p className="text-xs text-slate-500">Tablet</p>
                            <p className="text-base font-bold text-slate-900">
                                {devices.tablet}{' '}
                                <span className="text-xs font-normal text-slate-400">
                                    ({pct(devices.tablet)}%)
                                </span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Baris 3: Tabel Riwayat Kunjungan */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-2xs">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-slate-800">
                        Riwayat Kunjungan (User Agent & IP)
                    </h2>
                    <span className="text-xs text-slate-400">
                        Total {visits.length} kunjungan • Auto-tracked per sesi
                        browsing
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                        <thead>
                            <tr className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                                <th className="py-3 pr-4">IP Address</th>
                                <th className="px-4 py-3">Perangkat & OS</th>
                                <th className="px-4 py-3">Browser</th>
                                <th className="px-4 py-3">Waktu Kunjungan</th>
                                <th className="py-3 pl-4">
                                    Detail (User Agent)
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {visits.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="py-8 text-center text-slate-400"
                                    >
                                        Belum ada riwayat kunjungan tercatat.
                                    </td>
                                </tr>
                            ) : (
                                visits.map((item) => (
                                    <tr key={item.id}>
                                        <td className="py-3.5 pr-4 font-mono text-slate-600">
                                            {item.ip_address}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center gap-2">
                                                <DeviceIcon
                                                    device={item.device}
                                                />
                                                <span className="font-semibold text-slate-800">
                                                    {item.device}
                                                </span>
                                                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-500">
                                                    {item.os}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <BrowserBadge
                                                browser={item.browser}
                                            />
                                        </td>
                                        <td className="px-4 py-3.5 whitespace-nowrap">
                                            <div className="font-medium text-slate-700">
                                                {item.visited_at}
                                            </div>
                                            <div className="text-[11px] text-slate-400">
                                                {formatRelativeTime(
                                                    item.visited_at,
                                                )}
                                            </div>
                                        </td>
                                        <td className="py-3.5 pl-4">
                                            <div className="rounded bg-slate-50 px-3 py-1.5 font-mono text-[11px] text-slate-500">
                                                {item.user_agent}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}