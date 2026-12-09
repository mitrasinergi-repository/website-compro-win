import Card from '../../components/ui/Card';

export default function AdminSettings() {
    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold text-slate-900">
                Pengaturan Situs
            </h1>
            <Card title="Informasi Umum">
                <p className="text-sm text-slate-600">
                    Form pengaturan profil perusahaan, kontak, dan media sosial.
                </p>
            </Card>
        </div>
    );
}
