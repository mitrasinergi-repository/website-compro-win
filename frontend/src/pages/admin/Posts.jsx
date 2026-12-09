import DataTable from '../../components/admin/DataTable';

export default function AdminPosts() {
    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold text-slate-900">
                Kelola Artikel & Berita
            </h1>
            <DataTable
                columns={[
                    { key: 'title', label: 'Judul' },
                    { key: 'published_at', label: 'Tanggal Terbit' },
                ]}
            />
        </div>
    );
}
