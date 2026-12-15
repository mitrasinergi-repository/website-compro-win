import Shared_InputField from "./Shared_InputField";
import Shared_SectionCard from "./Shared_SectionCard";

export default function Compro_InfoSection({ profile, onChange, saving, onSave }) {
    return (
        <Shared_SectionCard
            title="Company Information"
            description="Identitas dan kontak utama perusahaan yang ditampilkan pada website dan footer."
            saving={saving}
            onSave={() =>
                onSave({
                    company_name: profile.company_name,
                    address: profile.address,
                    phone: profile.phone,
                    email: profile.email,
                    google_maps_url: profile.google_maps_url,
                })
            }
        >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Shared_InputField
                    label="Company Name"
                    value={profile.company_name || ""}
                    onChange={(v) => onChange("company_name", v)}
                    placeholder="PT Wavetek ..."
                />
                <Shared_InputField
                    label="Email"
                    type="email"
                    value={profile.email || ""}
                    onChange={(v) => onChange("email", v)}
                    placeholder="info@wavetek.co.id"
                />
                <Shared_InputField
                    label="Phone"
                    value={profile.phone || ""}
                    onChange={(v) => onChange("phone", v)}
                    placeholder="+62 ..."
                />
                <Shared_InputField
                    label="Google Maps Embed URL"
                    type="url"
                    value={profile.google_maps_url || ""}
                    onChange={(v) => onChange("google_maps_url", v)}
                    placeholder="https://www.google.com/maps/embed?..."
                />
                <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                        Address
                    </label>
                    <textarea
                        rows={2}
                        value={profile.address || ""}
                        onChange={(e) => onChange("address", e.target.value)}
                        placeholder="Alamat lengkap perusahaan"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                    />
                </div>
            </div>
        </Shared_SectionCard>
    );
}
