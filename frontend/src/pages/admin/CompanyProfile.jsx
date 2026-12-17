import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiClient } from "../../api/client";
import GalleryPickerModal from "../../components/admin/GalleryPickerModal";
import Shared_ConfirmModal from "../../components/admin/Shared_ConfirmModal";
import Compro_AboutSection from "../../components/admin/Compro_AboutSection";
import Compro_InfoSection from "../../components/admin/Compro_InfoSection";
import Compro_SocialMediaModal from "../../components/admin/Compro_SocialMediaModal";
import Compro_SocialMediaSection from "../../components/admin/Compro_SocialMediaSection";
import Compro_TaglineSection from "../../components/admin/Compro_TaglineSection";
import Compro_ValueModal from "../../components/admin/Compro_ValueModal";
import Compro_ValuesSection from "../../components/admin/Compro_ValuesSection";
import Compro_VisionMissionSection from "../../components/admin/Compro_VisionMissionSection";

const INITIAL_PROFILE = {
    company_name: "",
    address: "",
    phone: "",
    email: "",
    google_maps_url: "",
    company_profile_video_url: "",
    about_description_id: "",
    about_description_en: "",
    vision_id: "",
    vision_en: "",
    mission_id: "",
    mission_en: "",
    tagline_id: "",
    tagline_en: "",
    tagline_subtitle_id: "",
    tagline_subtitle_en: "",
    about_image_1_id: null,
    about_image_2_id: null,
    about_image_3_id: null,
    vision_mission_image_id: null,
};

export default function AdminCompanyProfile() {
    const [profile, setProfile] = useState(INITIAL_PROFILE);
    const [previews, setPreviews] = useState({
        about_image_1_id: null,
        about_image_2_id: null,
        about_image_3_id: null,
        vision_mission_image_id: null,
    });
    const [loading, setLoading] = useState(true);
    const [savingSection, setSavingSection] = useState("");
    const [galleryTarget, setGalleryTarget] = useState(null);

    const [values, setValues] = useState([]);
    const [valueModal, setValueModal] = useState({ open: false, data: null });

    const [socials, setSocials] = useState([]);
    const [socialModal, setSocialModal] = useState({ open: false, data: null });

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        let active = true;

        async function loadAll() {
            setLoading(true);
            try {
                const [profileRes, valuesRes, socialsRes] = await Promise.all([
                    apiClient.get("/admin/company-profile"),
                    apiClient.get("/admin/company-values"),
                    apiClient.get("/admin/company-social-media"),
                ]);
                if (!active) return;

                const p = profileRes?.data || {};
                const nextProfile = { ...INITIAL_PROFILE };
                for (const key of Object.keys(INITIAL_PROFILE)) {
                    nextProfile[key] = p[key] ?? INITIAL_PROFILE[key];
                }
                setProfile(nextProfile);
                setPreviews({
                    about_image_1_id: p.about_image1 || p.aboutImage1 || null,
                    about_image_2_id: p.about_image2 || p.aboutImage2 || null,
                    about_image_3_id: p.about_image3 || p.aboutImage3 || null,
                    vision_mission_image_id:
                        p.vision_mission_image || p.visionMissionImage || null,
                });

                setValues(Array.isArray(valuesRes?.data) ? valuesRes.data : []);
                setSocials(Array.isArray(socialsRes?.data) ? socialsRes.data : []);
            } catch (err) {
                if (!active) return;
                toast.error(err.message || "Gagal memuat data Company Profile.");
            } finally {
                if (active) setLoading(false);
            }
        }

        loadAll();
        return () => {
            active = false;
        };
    }, []);

    function updateField(name, value) {
        setProfile((prev) => ({ ...prev, [name]: value }));
    }

    function clearGalleryField(fieldKey) {
        updateField(fieldKey, null);
        setPreviews((prev) => ({ ...prev, [fieldKey]: null }));
    }

    async function saveProfileSection(sectionKey, payload) {
        setSavingSection(sectionKey);
        try {
            await apiClient.put("/admin/company-profile", payload);
            toast.success("Perubahan berhasil disimpan.");
        } catch (err) {
            toast.error(err.message || "Gagal menyimpan perubahan.");
        } finally {
            setSavingSection("");
        }
    }

    async function confirmDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            if (deleteTarget.type === "value") {
                await apiClient.delete(`/admin/company-values/${deleteTarget.item.id}`);
                setValues((prev) => prev.filter((item) => item.id !== deleteTarget.item.id));
                toast.success("Company Value berhasil dihapus.");
            } else if (deleteTarget.type === "social") {
                await apiClient.delete(`/admin/company-social-media/${deleteTarget.item.id}`);
                setSocials((prev) => prev.filter((item) => item.id !== deleteTarget.item.id));
                toast.success("Social Media berhasil dihapus.");
            }
            setDeleteTarget(null);
        } catch (err) {
            toast.error(err.message || "Gagal menghapus data.");
        } finally {
            setDeleting(false);
        }
    }

    if (loading) {
        return (
            <div className="p-6 text-sm text-slate-500">
                Memuat pengaturan Company Profile...
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-10">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">
                    Company Settings
                </h1>
                <p className="text-sm text-slate-500">
                    Kelola informasi perusahaan, konten 2 bahasa, nilai perusahaan, dan tautan media sosial.
                </p>
            </div>

            <Compro_InfoSection
                profile={profile}
                onChange={updateField}
                saving={savingSection === "info"}
                onSave={(payload) => saveProfileSection("info", payload)}
            />

            <Compro_AboutSection
                profile={profile}
                previews={previews}
                onChange={updateField}
                onPickGallery={setGalleryTarget}
                onClearGallery={clearGalleryField}
                saving={savingSection === "about"}
                onSave={(payload) => saveProfileSection("about", payload)}
            />

            <Compro_ValuesSection
                values={values}
                onAdd={() => setValueModal({ open: true, data: null })}
                onEdit={(item) => setValueModal({ open: true, data: item })}
                onDelete={(id) => {
                    const item = values.find((v) => v.id === id);
                    if (item) setDeleteTarget({ type: "value", item });
                }}
            />

            <Compro_VisionMissionSection
                profile={profile}
                preview={previews.vision_mission_image_id}
                onChange={updateField}
                onPickGallery={() => setGalleryTarget("vision_mission_image_id")}
                onClearGallery={() => clearGalleryField("vision_mission_image_id")}
                saving={savingSection === "vision"}
                onSave={(payload) => saveProfileSection("vision", payload)}
            />

            <Compro_TaglineSection
                profile={profile}
                onChange={updateField}
                saving={savingSection === "tagline"}
                onSave={(payload) => saveProfileSection("tagline", payload)}
            />

            <Compro_SocialMediaSection
                socials={socials}
                onAdd={() => setSocialModal({ open: true, data: null })}
                onEdit={(item) => setSocialModal({ open: true, data: item })}
                onDelete={(id) => {
                    const item = socials.find((s) => s.id === id);
                    if (item) setDeleteTarget({ type: "social", item });
                }}
            />

            <GalleryPickerModal
                open={Boolean(galleryTarget)}
                selectedId={galleryTarget ? profile[galleryTarget] : null}
                onClose={() => setGalleryTarget(null)}
                onSelect={(item) => {
                    if (!galleryTarget) return;
                    updateField(galleryTarget, item.id);
                    setPreviews((prev) => ({ ...prev, [galleryTarget]: item }));
                }}
            />

            {valueModal.open && (
                <Compro_ValueModal
                    initialData={valueModal.data}
                    defaultSortOrder={
                        values.reduce(
                            (max, item) => Math.max(max, Number(item.sort_order) || 0),
                            0,
                        ) + 1
                    }
                    onClose={() => setValueModal({ open: false, data: null })}
                    onSaved={(saved, isEdit) => {
                        setValues((prev) =>
                            isEdit
                                ? prev.map((v) => (v.id === saved.id ? saved : v))
                                : [...prev, saved],
                        );
                        setValueModal({ open: false, data: null });
                    }}
                />
            )}

            {socialModal.open && (
                <Compro_SocialMediaModal
                    initialData={socialModal.data}
                    defaultSortOrder={
                        socials.reduce(
                            (max, item) => Math.max(max, Number(item.sort_order) || 0),
                            0,
                        ) + 1
                    }
                    onClose={() => setSocialModal({ open: false, data: null })}
                    onSaved={(saved, isEdit) => {
                        setSocials((prev) =>
                            isEdit
                                ? prev.map((s) => (s.id === saved.id ? saved : s))
                                : [...prev, saved],
                        );
                        setSocialModal({ open: false, data: null });
                    }}
                />
            )}
            <Shared_ConfirmModal
                open={Boolean(deleteTarget)}
                title={
                    deleteTarget?.type === "value"
                        ? "Hapus Company Value"
                        : "Hapus Social Media"
                }
                message={
                    deleteTarget?.type === "value"
                        ? `Apakah Anda yakin ingin menghapus "${deleteTarget?.item?.title_id || ""}"?`
                        : `Apakah Anda yakin ingin menghapus tautan "${deleteTarget?.item?.platform || ""}"?`
                }
                loading={deleting}
                onConfirm={confirmDelete}
                onClose={() => setDeleteTarget(null)}
            />
        </div>
    );
}
