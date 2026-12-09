import DataTable from '../../components/admin/DataTable';

export default function AdminClients() {
    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold text-slate-900">Kelola Klien</h1>
            <DataTable
                columns={[
                    { key: 'name', label: 'Nama Klien' },
                    { key: 'website', label: 'Website' },
                ]}
            />
        </div>
    );
}
