import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import apiClient from '../../api/client';

const INITIAL_FORM = {
    host: '',
    username: '',
    password: '',
    secure: 'SSL',
    from_email: '',
    from_name: '',
    to_email: '',
};

export default function ConfigMailAdmin() {
    const [form, setForm] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        let active = true;
        const fetchConfig = async () => {
            setLoading(true);
            setError('');
            try {
                const res = await apiClient.get('/admin/config_mail');
                const data = res?.data || res;
                if (active && data) {
                    setForm({
                        host: data.host || '',
                        username: data.username || '',
                        password: data.password || '',
                        secure: data.secure ?? 'SSL',
                        from_email: data.from_email || '',
                        from_name: data.from_name || '',
                        to_email: data.to_email || '',
                    });
                }
            } catch (err) {
                if (active) {
                    setError(
                        err?.response?.data?.message ||
                            err?.message ||
                            'Gagal memuat konfigurasi email.'
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchConfig();
        return () => {
            active = false;
        };
    }, []);

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const res = await apiClient.post('/admin/config_mail/save', form);
            if (res?.data) {
                setForm({
                    host: res.data.host || '',
                    username: res.data.username || '',
                    password: res.data.password || '',
                    secure: res.data.secure ?? '',
                    from_email: res.data.from_email || '',
                    from_name: res.data.from_name || '',
                    to_email: res.data.to_email || '',
                });
            }
            setSuccess(res?.message || 'Konfigurasi email berhasil disimpan.');
        } catch (err) {
            setError(
                err?.response?.data?.message ||
                    err?.message ||
                    'Gagal menyimpan konfigurasi email.'
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                <h1 className="mb-6 text-base font-medium text-slate-700">
                    Konfigurasi Email
                </h1>

                {error && (
                    <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                        {success}
                    </div>
                )}

                {loading ? (
                    <div className="py-10 text-center text-sm text-slate-400">
                        Memuat konfigurasi email...
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Host */}
                        <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-12 md:gap-6">
                            <label className="text-sm text-slate-600 md:col-span-3">
                                Host
                            </label>
                            <div className="md:col-span-9">
                                <input
                                    type="text"
                                    required
                                    placeholder="relay.excellent.co.id"
                                    value={form.host}
                                    onChange={(e) =>
                                        handleChange('host', e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 transition focus:border-blue-600 focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Username */}
                        <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-12 md:gap-6">
                            <label className="text-sm text-slate-600 md:col-span-3">
                                Username
                            </label>
                            <div className="md:col-span-9">
                                <input
                                    type="text"
                                    placeholder="relay.wavetek@excellent.co.id"
                                    value={form.username}
                                    onChange={(e) =>
                                        handleChange('username', e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 transition focus:border-blue-600 focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-12 md:gap-6">
                            <label className="text-sm text-slate-600 md:col-span-3">
                                Password
                            </label>
                            <div className="relative md:col-span-9">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••••••"
                                    value={form.password}
                                    onChange={(e) =>
                                        handleChange('password', e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-10 pl-3.5 text-sm text-slate-700 transition focus:border-blue-600 focus:outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword((prev) => !prev)
                                    }
                                    className="absolute top-2.5 right-3 text-slate-400 hover:text-slate-600"
                                    title={
                                        showPassword
                                            ? 'Sembunyikan password'
                                            : 'Lihat password'
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Secure */}
                        <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-12 md:gap-6">
                            <label className="text-sm text-slate-600 md:col-span-3">
                                Secure
                            </label>
                            <div className="md:col-span-9">
                                <input
                                    type="text"
                                    placeholder="SSL"
                                    value={form.secure}
                                    onChange={(e) =>
                                        handleChange('secure', e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 transition focus:border-blue-600 focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Email Pengirim */}
                        <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-12 md:gap-6">
                            <label className="text-sm text-slate-600 md:col-span-3">
                                Email Pengirim
                            </label>
                            <div className="md:col-span-9">
                                <input
                                    type="email"
                                    required
                                    placeholder="webcomp.msg@wavetek.co.id"
                                    value={form.from_email}
                                    onChange={(e) =>
                                        handleChange(
                                            'from_email',
                                            e.target.value
                                        )
                                    }
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 transition focus:border-blue-600 focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Nama Pengirim */}
                        <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-12 md:gap-6">
                            <label className="text-sm text-slate-600 md:col-span-3">
                                Nama Pengirim
                            </label>
                            <div className="md:col-span-9">
                                <input
                                    type="text"
                                    required
                                    placeholder="Wavetec Website"
                                    value={form.from_name}
                                    onChange={(e) =>
                                        handleChange(
                                            'from_name',
                                            e.target.value
                                        )
                                    }
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 transition focus:border-blue-600 focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Kirim Ke */}
                        <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-12 md:gap-6">
                            <label className="text-sm text-slate-600 md:col-span-3">
                                Kirim Ke
                            </label>
                            <div className="md:col-span-9">
                                <input
                                    type="email"
                                    required
                                    placeholder="info@wavetek.co.id"
                                    value={form.to_email}
                                    onChange={(e) =>
                                        handleChange('to_email', e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 transition focus:border-blue-600 focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Tombol Save */}
                        <div className="grid grid-cols-1 pt-2 md:grid-cols-12 md:gap-6">
                            <div className="md:col-span-9 md:col-start-4">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-lg bg-emerald-500 px-5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-600 disabled:opacity-60"
                                >
                                    {saving ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}