import Card from '../../components/ui/Card';

export default function About() {
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-900">Tentang Kami</h1>
            <Card title="Profil Perusahaan">
                <p className="text-sm leading-relaxed text-slate-600">
                    Halaman profil perusahaan, visi-misi, dan tim PT Wavetek.
                </p>
            </Card>
        </div>
    );
}
