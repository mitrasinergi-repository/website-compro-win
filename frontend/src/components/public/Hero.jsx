import { Link } from 'react-router-dom';
import Button from '../ui/Button';

export default function Hero({
    title = 'Solusi Teknologi & Rekayasa Terpercaya',
    subtitle = 'PT Wavetek membantu transformasi digital dan infrastruktur teknologi perusahaan Anda.',
}) {
    return (
        <section className="rounded-2xl bg-slate-900 px-8 py-16 text-white">
            <div className="max-w-2xl space-y-4">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    {title}
                </h1>
                <p className="text-base text-slate-300">{subtitle}</p>
                <div className="flex flex-wrap gap-3 pt-2">
                    <Link to="/services">
                        <Button>Lihat Layanan</Button>
                    </Link>
                    <Link to="/contact">
                        <Button variant="secondary">Hubungi Kami</Button>
                    </Link>
                </div>
            </div>
        </section>
    );
}
