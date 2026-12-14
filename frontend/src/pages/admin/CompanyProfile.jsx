import DataTable from "../../components/admin/DataTable";

export default function AdminServices() {
    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold text-slate-900">
                Company Profile
            </h1>
            <DataTable
                columns={[
                    { key: "title", label: "Nama Layanan" },
                    { key: "status", label: "Status" },
                ]}
            />
        </div>
    );
}
