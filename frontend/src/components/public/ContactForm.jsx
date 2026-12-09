import { useState } from 'react';
import apiClient from '../../api/client';
import Button from '../ui/Button';
import Input from '../ui/Input';

export default function ContactForm() {
    const [form, setForm] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    });
    const [status, setStatus] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setStatus(null);
        try {
            await apiClient.post('/public/contact', form);
            setStatus({
                type: 'success',
                text: 'Pesan Anda berhasil dikirim.',
            });
            setForm({ name: '', email: '', subject: '', message: '' });
        } catch (err) {
            setStatus({
                type: 'error',
                text: err.message || 'Gagal mengirim pesan.',
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input
                label="Nama Lengkap"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
            />
            <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
            />
            <Input
                label="Subjek"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
            <label className="block space-y-1.5">
                <span className="block text-sm font-medium text-slate-700">
                    Pesan
                </span>
                <textarea
                    rows={4}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                    value={form.message}
                    onChange={(e) =>
                        setForm({ ...form, message: e.target.value })
                    }
                    required
                />
            </label>
            {status && (
                <p
                    className={`text-sm ${status.type === 'success' ? 'text-emerald-600' : 'text-red-600'}`}
                >
                    {status.text}
                </p>
            )}
            <Button type="submit" disabled={submitting}>
                {submitting ? 'Mengirim...' : 'Kirim Pesan'}
            </Button>
        </form>
    );
}
