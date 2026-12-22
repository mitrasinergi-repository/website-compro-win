import { useEffect, useState } from "react";
import { apiClient } from "../api/client";
import Shared_useCompanyProfile from "./Shared_useCompanyProfile";
import Shared_useProducts from "./Shared_useProducts";
import Shared_useSolutions from "./Shared_useSolutions";

const DUMMY_HERO_SLIDES = [
    {
        id: "dummy-1",
        image_url:
            "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1920&q=80",
        title_id:
            "Teknologi Terintegrasi untuk Operasional yang Lebih Cerdas",
        title_en: "Integrated Technology for Smarter Operations",
        subtitle_id:
            "Menghadirkan integrasi infrastruktur digital dan teknologi cerdas untuk mendukung operasional yang lebih terhubung, efisien, dan andal.",
        subtitle_en:
            "Delivering digital infrastructure integration and smart technology to support more connected, efficient, and reliable operations.",
        primary_button_text_id: "Jelajahi Produk",
        primary_button_text_en: "Explore Products",
        primary_button_url: "/products",
        secondary_button_text_id: "Hubungi Tim Kami",
        secondary_button_text_en: "Contact Our Team",
        secondary_button_url: "/contact",
    },
    {
        id: "dummy-2",
        image_url:
            "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1920&q=80",
        title_id:
            "Solusi Jaringan & Infrastruktur Andal Berstandar Industri",
        title_en: "Industry-Grade Reliable Network & Infrastructure Solutions",
        subtitle_id:
            "Perancangan, penyediaan perangkat, hingga pemantauan jaringan terpusat yang disesuaikan dengan tantangan unik sektor bisnis Anda.",
        subtitle_en:
            "End-to-end engineering, equipment supply, and centralized network monitoring tailored to your industry's unique challenges.",
        primary_button_text_id: "Eksplorasi Solusi",
        primary_button_text_en: "Explore Solutions",
        primary_button_url: "/solutions/1",
        secondary_button_text_id: "Hubungi Tim Kami",
        secondary_button_text_en: "Contact Our Team",
        secondary_button_url: "/contact",
    },
    {
        id: "dummy-3",
        image_url:
            "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1920&q=80",
        title_id:
            "Otomasi & Pemantauan Real-Time untuk Efisiensi Maksimal",
        title_en: "Automation & Real-Time Monitoring for Maximum Efficiency",
        subtitle_id:
            "Integrasikan sensor lapangan, telekomunikasi, dan platform analitik ke dalam satu ekosistem pemantauan yang responsif 24/7.",
        subtitle_en:
            "Unify field sensors, telecommunications, and analytics platforms into a responsive 24/7 monitoring ecosystem.",
        primary_button_text_id: "Lihat Katalog Produk",
        primary_button_text_en: "View Product Catalog",
        primary_button_url: "/products",
        secondary_button_text_id: "Konsultasi Sekarang",
        secondary_button_text_en: "Consult Now",
        secondary_button_url: "/contact",
    },
];

const DUMMY_SERVICES = [
    {
        id: 1,
        icon: "satellite-dish",
        title_id: "System Engineering",
        title_en: "System Engineering",
        detail_id:
            "Perancangan dan rekayasa sistem terpadu (telekomunikasi, penyiaran, dan IoT) yang disesuaikan secara presisi dengan spesifikasi teknis dan kebutuhan operasional bisnis Anda.",
        detail_en:
            "Design and engineering of integrated systems (telecommunications, broadcasting, and IoT) precisely tailored to your technical specifications and operational business needs.",
    },
    {
        id: 2,
        icon: "satellite-dish",
        title_id: "Equipment Supply",
        title_en: "Equipment Supply",
        detail_id:
            "Pengadaan perangkat keras dan perangkat lunak berkualitas tinggi dari prinsipal global tepercaya untuk menjamin keandalan infrastruktur Anda.",
        detail_en:
            "Procurement of high-quality hardware and software from trusted global principals to ensure the reliability of your infrastructure.",
    },
    {
        id: 3,
        icon: "satellite-dish",
        title_id: "Installation & Commissioning",
        title_en: "Installation & Commissioning",
        detail_id:
            "Pemasangan perangkat di lapangan serta pengujian performa menyeluruh oleh tim teknisi berpengalaman hingga sistem siap beroperasi penuh.",
        detail_en:
            "On-site equipment installation and comprehensive performance testing by experienced engineers until the system is fully operational.",
    },
    {
        id: 4,
        icon: "satellite-dish",
        title_id: "System Warranty & Support",
        title_en: "System Warranty & Support",
        detail_id:
            "Jaminan purnajual, pemeliharaan berkala, serta dukungan teknis responsif untuk menjaga kontinuitas dan performa operasional sistem Anda.",
        detail_en:
            "After-sales warranty, preventive maintenance, and responsive technical support to maintain your system's continuity and operational performance.",
    },
    {
        id: 5,
        icon: "satellite-dish",
        title_id: "Integrated Solutions",
        title_en: "Integrated Solutions",
        detail_id:
            "Penyatuan berbagai subsistem jaringan, sensor, dan platform pemantauan ke dalam satu ekosistem terpusat yang efisien dan mudah dikelola.",
        detail_en:
            "Unification of network subsystems, sensors, and monitoring platforms into a single centralized, efficient, and easy-to-manage ecosystem.",
    },
    {
        id: 6,
        icon: "satellite-dish",
        title_id: "Turnkey Project Delivery",
        title_en: "Turnkey Project Delivery",
        detail_id:
            "Pengelolaan proyek secara menyeluruh dari tahap studi kelayakan, desain, implementasi, hingga serah terima siap pakai.",
        detail_en:
            "End-to-end project delivery from feasibility study, design, and implementation through ready-to-operate handover.",
    },
];

const DUMMY_PROJECTS = [
    {
        id: 1,
        category_id: "Telekomunikasi",
        category_en: "Telecommunications",
        title_id: "Modernisasi Sistem Transmisi & Monitoring Jaringan Nasional",
        title_en: "National Transmission & Network Monitoring Modernization",
        description_id:
            "Implementasi perangkat monitoring terpusat untuk meningkatkan keandalan jaringan di lebih dari 40 titik strategis.",
        description_en:
            "Centralized monitoring deployment to improve network reliability across more than 40 strategic sites.",
        image_url: "https://placehold.co/800x450/EEF3F0/3F7D5F?text=Project+1",
    },
    {
        id: 2,
        category_id: "Energi & Utilitas",
        category_en: "Energy & Utilities",
        title_id: "Integrasi Panel Otomasi & Sensor Real-Time",
        title_en: "Automation Panel & Real-Time Sensor Integration",
        description_id:
            "Pemasangan sistem akuisisi data otomatis untuk efisiensi distribusi daya.",
        description_en:
            "Automated data acquisition system installation for efficient power distribution.",
        image_url: "https://placehold.co/800x450/EEF3F0/3F7D5F?text=Project+2",
    },
];

const DUMMY_CLIENTS = [
    { id: 1, name: "BaliTower" },
    { id: 2, name: "Indosat" },
    { id: 3, name: "XLSmart" },
    { id: 4, name: "Telkomsel" },
];

const DUMMY_PARTNERS = [
    {
        id: 1,
        name: "Global Tech A",
        description_id:
            "Prinsipal perangkat jaringan dan transmisi optik terkemuka.",
        description_en:
            "Leading principal of network and optical transmission equipment.",
        url: "#",
    },
    {
        id: 2,
        name: "Global Tech B",
        description_id:
            "Penyedia solusi otomasi industri dan sensor presisi.",
        description_en:
            "Provider of industrial automation and precision sensor solutions.",
        url: "#",
    },
    {
        id: 3,
        name: "Global Tech C",
        description_id:
            "Platform manajemen energi dan keamanan infrastruktur.",
        description_en:
            "Energy management and infrastructure security platform.",
        url: "#",
    },
];

const DUMMY_GALLERY = Array.from({ length: 6 }, (_, i) => ({
    id: i + 1,
    title_id: `Dokumentasi Lapangan ${i + 1}`,
    title_en: `Field Documentation ${i + 1}`,
    image_url: `https://placehold.co/640x360/EEF3F0/3F7D5F?text=Gallery+${i + 1}`,
}));

function hasItems(res) {
    return (
        res.status === "fulfilled" &&
        Array.isArray(res.value?.data) &&
        res.value.data.length > 0
    );
}

export default function Home_useHomeData() {
    const { profile } = Shared_useCompanyProfile();
    const { products } = Shared_useProducts();
    const { solutions } = Shared_useSolutions();

    const [heroSlides, setHeroSlides] = useState(DUMMY_HERO_SLIDES);
    const [services, setServices] = useState(DUMMY_SERVICES);
    const [projects, setProjects] = useState(DUMMY_PROJECTS);
    const [clients, setClients] = useState(DUMMY_CLIENTS);
    const [gallery, setGallery] = useState(DUMMY_GALLERY);

    useEffect(() => {
        let active = true;

        async function loadExtraHomeData() {
            const [hRes, sRes, projRes, cRes, gRes] = await Promise.allSettled([
                apiClient.get("/public/hero-slides"),
                apiClient.get("/public/services"),
                apiClient.get("/public/projects"),
                apiClient.get("/public/clients"),
                apiClient.get("/public/gallery"),
            ]);
            if (!active) return;

            if (hasItems(hRes)) setHeroSlides(hRes.value.data);
            if (hasItems(sRes)) setServices(sRes.value.data);
            if (hasItems(projRes)) setProjects(projRes.value.data);
            if (hasItems(cRes)) setClients(cRes.value.data);
            if (hasItems(gRes)) setGallery(gRes.value.data);
        }

        loadExtraHomeData();
        return () => {
            active = false;
        };
    }, []);

    return {
        heroSlides,
        profile,
        products,
        solutions,
        services,
        projects,
        clients,
        partners: DUMMY_PARTNERS,
        gallery,
    };
}
