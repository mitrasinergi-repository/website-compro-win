import { useState } from "react";
import RichTextEditor from "./RichTextEditor";
import Shared_GallerySlot from "./Shared_GallerySlot";
import Shared_InputField from "./Shared_InputField";
import Shared_LanguageTabs from "./Shared_LanguageTabs";
import Shared_SectionCard from "./Shared_SectionCard";

export default function Compro_AboutSection({
    profile,
    previews,
    onChange,
    onPickGallery,
    onClearGallery,
    saving,
    onSave,
}) {
    const [lang, setLang] = useState("id");

    return (
        <Shared_SectionCard
            title="About Company"
            description="Deskripsi tentang perusahaan, video profil YouTube, dan 3 gambar pendukung dari Gallery."
            saving={saving}
            onSave={() =>
                onSave({
                    about_description_id: profile.about_description_id,
                    about_description_en: profile.about_description_en,
                    company_profile_video_url: profile.company_profile_video_url,
                    about_image_1_id: profile.about_image_1_id,
                    about_image_2_id: profile.about_image_2_id,
                    about_image_3_id: profile.about_image_3_id,
                })
            }
        >
            <div className="space-y-5">
                <div>
                    <div className="mb-2 flex items-center justify-between">
                        <label className="text-sm font-medium text-slate-700">
                            About Description
                        </label>
                        <Shared_LanguageTabs value={lang} onChange={setLang} />
                    </div>
                    {lang === "id" ? (
                        <RichTextEditor
                            value={profile.about_description_id || ""}
                            onChange={(v) => onChange("about_description_id", v)}
                        />
                    ) : (
                        <RichTextEditor
                            value={profile.about_description_en || ""}
                            onChange={(v) => onChange("about_description_en", v)}
                        />
                    )}
                </div>

                <Shared_InputField
                    label="YouTube Video Profile URL"
                    type="url"
                    value={profile.company_profile_video_url || ""}
                    onChange={(v) => onChange("company_profile_video_url", v)}
                    placeholder="https://www.youtube.com/watch?v=..."
                />

                <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                        About Gallery Images (3 Gambar)
                    </label>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {["about_image_1_id", "about_image_2_id", "about_image_3_id"].map(
                            (fieldKey, idx) => (
                                <Shared_GallerySlot
                                    key={fieldKey}
                                    label={`About Image ${idx + 1}`}
                                    image={previews[fieldKey]}
                                    onPick={() => onPickGallery(fieldKey)}
                                    onClear={() => onClearGallery(fieldKey)}
                                />
                            ),
                        )}
                    </div>
                </div>
            </div>
        </Shared_SectionCard>
    );
}
