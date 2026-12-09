import DataTable from '../../components/admin/DataTable';

export default function AdminProjects() {
    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold text-slate-900">Kelola Proyek</h1>
            <DataTable
                columns={[
                    { key: 'title', label: 'Nama Proyek' },
                    { key: 'client', label: 'Klien' },
                ]}
            />
        </div>
    );
}
