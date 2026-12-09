import Card from '../ui/Card';

export default function ServiceList({ services = [] }) {
    if (!services.length) {
        return (
            <p className="text-sm text-slate-500">
                Belum ada data layanan yang ditampilkan.
            </p>
        );
    }

    return (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
                <Card key={service.id || service.title} title={service.title}>
                    <p className="text-sm text-slate-600">
                        {service.description}
                    </p>
                </Card>
            ))}
        </div>
    );
}
