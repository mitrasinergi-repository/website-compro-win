import { useState } from "react";
import RichTextEditor from "./RichTextEditor";
import Shared_GallerySlot from "./Shared_GallerySlot";
import Shared_LanguageTabs from "./Shared_LanguageTabs";
import Shared_SectionCard from "./Shared_SectionCard";

export default function Compro_VisionMissionSection({
    profile,
    preview,
    onChange,
    onPickGallery,
    onClearGallery,
    saving,
    onSave,
}) {
    const [lang, setLang] = useState("id");

    return (
        <Shared_SectionCard
            title="Vision & Mission"
            description="Visi dan misi perusahaan dalam 2 bahasa serta 1 gambar pendukung dari Gallery."
            saving={saving}
            onSave={() =>
                onSave({
                    vision_id: profile.vision_id,
                    vision_en: profile.vision_en,
                    mission_id: profile.mission_id,
                    mission_en: profile.mission_en,
                    vision_mission_image_id: profile.vision_mission_image_id,
                })
            }
        >
            <div className="space-y-5">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-700">
                        Bahasa Konten
                    </span>
                    <Shared_LanguageTabs value={lang} onChange={setLang} />
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Vision ({lang.toUpperCase()})
                    </label>
                    {lang === "id" ? (
                        <RichTextEditor
                            value={profile.vision_id || ""}
                            onChange={(v) => onChange("vision_id", v)}
                        />
                    ) : (
                        <RichTextEditor
                            value={profile.vision_en || ""}
                            onChange={(v) => onChange("vision_en", v)}
                        />
                    )}
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Mission ({lang.toUpperCase()})
                    </label>
                    {lang === "id" ? (
                        <RichTextEditor
                            value={profile.mission_id || ""}
                            onChange={(v) => onChange("mission_id", v)}
                        />
                    ) : (
                        <RichTextEditor
                            value={profile.mission_en || ""}
                            onChange={(v) => onChange("mission_en", v)}
                        />
                    )}
                </div>

                <div className="max-w-xs">
                    <Shared_GallerySlot
                        label="Vision & Mission Image"
                        image={preview}
                        onPick={onPickGallery}
                        onClear={onClearGallery}
                    />
                </div>
            </div>
        </Shared_SectionCard>
    );
}
