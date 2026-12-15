import { useState } from "react";
import Shared_InputField from "./Shared_InputField";
import Shared_LanguageTabs from "./Shared_LanguageTabs";
import Shared_SectionCard from "./Shared_SectionCard";

export default function Compro_TaglineSection({ profile, onChange, saving, onSave }) {
    const [lang, setLang] = useState("id");

    return (
        <Shared_SectionCard
            title="Tagline"
            description="Kalimat utama dan subtitle pada section tagline website dalam 2 bahasa."
            saving={saving}
            onSave={() =>
                onSave({
                    tagline_id: profile.tagline_id,
                    tagline_en: profile.tagline_en,
                    tagline_subtitle_id: profile.tagline_subtitle_id,
                    tagline_subtitle_en: profile.tagline_subtitle_en,
                })
            }
        >
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-700">
                        Bahasa Konten
                    </span>
                    <Shared_LanguageTabs value={lang} onChange={setLang} />
                </div>

                {lang === "id" ? (
                    <>
                        <Shared_InputField
                            label="Tagline (ID)"
                            value={profile.tagline_id || ""}
                            onChange={(v) => onChange("tagline_id", v)}
                            placeholder="Masukkan tagline utama (ID)"
                        />
                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                Tagline Subtitle (ID)
                            </label>
                            <textarea
                                rows={2}
                                value={profile.tagline_subtitle_id || ""}
                                onChange={(e) =>
                                    onChange("tagline_subtitle_id", e.target.value)
                                }
                                placeholder="Masukkan subtitle tagline (ID)"
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                            />
                        </div>
                    </>
                ) : (
                    <>
                        <Shared_InputField
                            label="Tagline (EN)"
                            value={profile.tagline_en || ""}
                            onChange={(v) => onChange("tagline_en", v)}
                            placeholder="Enter main tagline (EN)"
                        />
                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                Tagline Subtitle (EN)
                            </label>
                            <textarea
                                rows={2}
                                value={profile.tagline_subtitle_en || ""}
                                onChange={(e) =>
                                    onChange("tagline_subtitle_en", e.target.value)
                                }
                                placeholder="Enter tagline subtitle (EN)"
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                            />
                        </div>
                    </>
                )}
            </div>
        </Shared_SectionCard>
    );
}
