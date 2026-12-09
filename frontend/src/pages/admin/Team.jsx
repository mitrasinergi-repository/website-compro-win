import DataTable from '../../components/admin/DataTable';

export default function AdminTeam() {
    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold text-slate-900">Kelola Tim</h1>
            <DataTable
                columns={[
                    { key: 'name', label: 'Nama' },
                    { key: 'role', label: 'Jabatan' },
                ]}
            />
        </div>
    );
}
