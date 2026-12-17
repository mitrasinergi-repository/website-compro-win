import { useEffect, useState } from "react";
import { apiClient } from "../api/client";

const DUMMY_PROFILE = {
    company_name: "Wavetek Indonesia",
    tagline_id: "Teknologi Terintegrasi untuk Operasional yang Lebih Cerdas",
    tagline_en: "Integrated Technology for Smarter Operations",
    tagline_subtitle_id:
        "Menghadirkan solusi infrastruktur jaringan, otomasi industri, dan sistem monitoring terpadu untuk efisiensi bisnis Anda.",
    tagline_subtitle_en:
        "Delivering network infrastructure, industrial automation, and integrated monitoring solutions for your business efficiency.",
    about_description_id:
        "<p>Wavetek adalah mitra teknologi yang berfokus pada penyediaan solusi rekayasa, otomasi, dan sistem komunikasi industri berstandar tinggi.</p>",
    about_description_en:
        "<p>Wavetek is a technology partner focused on high-standard engineering, automation, and industrial communication solutions.</p>",
    company_profile_video_url: "",
};

const DUMMY_VALUES = [
    {
        id: 1,
        icon: "shield-check",
        title_id: "Integritas",
        title_en: "Integrity",
        description_id: "Berkomitmen pada transparansi dan keandalan.",
        description_en: "Committed to transparency and reliability.",
    },
    {
        id: 2,
        icon: "lightbulb",
        title_id: "Inovasi",
        title_en: "Innovation",
        description_id: "Selalu menghadirkan solusi teknologi terbaru.",
        description_en: "Continuously delivering cutting-edge technology solutions.",
    },
    {
        id: 3,
        icon: "award",
        title_id: "Kualitas",
        title_en: "Quality",
        description_id: "Standar tinggi di setiap hasil pekerjaan.",
        description_en: "High standards in every deliverable.",
    },
    {
        id: 4,
        icon: "users",
        title_id: "Kolaborasi",
        title_en: "Collaboration",
        description_id: "Tumbuh bersama mitra dan pelanggan.",
        description_en: "Growing together with partners and clients.",
    },
];

let cachedData = null;
let inflightPromise = null;

function fetchCompanyDataOnce() {
    if (cachedData !== null) {
        return Promise.resolve(cachedData);
    }
    if (!inflightPromise) {
        inflightPromise = Promise.allSettled([
            apiClient.get("/public/company-profile"),
            apiClient.get("/public/company-values"),
            apiClient.get("/public/company-social-media"),
        ])
            .then(([pRes, vRes, sRes]) => {
                let profile = DUMMY_PROFILE;
                if (pRes.status === "fulfilled" && pRes.value?.data) {
                    const nonEmpty = Object.fromEntries(
                        Object.entries(pRes.value.data).filter(
                            ([, v]) => v !== null && v !== "",
                        ),
                    );
                    profile = { ...DUMMY_PROFILE, ...nonEmpty };
                }

                const values =
                    vRes.status === "fulfilled" &&
                    Array.isArray(vRes.value?.data) &&
                    vRes.value.data.length > 0
                        ? vRes.value.data
                        : DUMMY_VALUES;

                const socials =
                    sRes.status === "fulfilled" && Array.isArray(sRes.value?.data)
                        ? sRes.value.data
                        : [];

                cachedData = { profile, values, socials };
                return cachedData;
            })
            .finally(() => {
                inflightPromise = null;
            });
    }
    return inflightPromise;
}

export default function Shared_useCompanyProfile() {
    const [state, setState] = useState(
        cachedData ?? {
            profile: DUMMY_PROFILE,
            values: DUMMY_VALUES,
            socials: [],
        },
    );
    const [loading, setLoading] = useState(cachedData === null);

    useEffect(() => {
        let active = true;

        fetchCompanyDataOnce().then((data) => {
            if (!active) return;
            setState(data);
            setLoading(false);
        });

        return () => {
            active = false;
        };
    }, []);

    return { ...state, loading };
}
