import { useEffect, useState } from "react";
import { apiClient } from "../api/client";

const FALLBACK_SOLUTIONS = Array.from({ length: 6 }, (_, i) => ({
    id: i + 1,
    icon: "township",
    title_id: "Residential & Smart Township",
    title_en: "Residential & Smart Township",
    short_description_id:
        "Integrasi pemantauan lingkungan cerdas, deteksi dini kebencanaan, serta jaringan konektivitas terpadu untuk kawasan hunian modern dan kota mandiri.",
    short_description_en:
        "Integration of smart environmental monitoring, disaster early detection, and unified connectivity networks for modern residential areas and independent townships.",
    full_description_id:
        "<p>Integrasi pemantauan lingkungan cerdas, deteksi dini kebencanaan, serta jaringan konektivitas terpadu untuk kawasan hunian modern dan kota mandiri.</p>",
    full_description_en:
        "<p>Integration of smart environmental monitoring, disaster early detection, and unified connectivity networks for modern residential areas and independent townships.</p>",
}));

let cachedSolutions = null;
let inflightPromise = null;

function fetchSolutionsOnce() {
    if (cachedSolutions !== null) {
        return Promise.resolve(cachedSolutions);
    }
    if (!inflightPromise) {
        inflightPromise = apiClient
            .get("/public/solutions")
            .then((res) => {
                if (Array.isArray(res?.data) && res.data.length > 0) {
                    cachedSolutions = res.data;
                } else {
                    cachedSolutions = FALLBACK_SOLUTIONS;
                }
                return cachedSolutions;
            })
            .catch(() => {
                cachedSolutions = FALLBACK_SOLUTIONS;
                return cachedSolutions;
            })
            .finally(() => {
                inflightPromise = null;
            });
    }
    return inflightPromise;
}

export default function Shared_useSolutions() {
    const [solutions, setSolutions] = useState(cachedSolutions ?? FALLBACK_SOLUTIONS);
    const [loading, setLoading] = useState(cachedSolutions === null);

    useEffect(() => {
        let active = true;

        fetchSolutionsOnce().then((data) => {
            if (!active) return;
            setSolutions(data);
            setLoading(false);
        });

        return () => {
            active = false;
        };
    }, []);

    return { solutions, loading };
}
