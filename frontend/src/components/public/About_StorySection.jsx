import { useLanguage } from "../../i18n/LanguageContext";

const DUMMY_ABOUT_ID = `
<p>Didirikan pada tahun 2012 oleh tim insinyur berpengalaman dari PT Mitra Sinergi Adhitama, PT Wavetek Integra Nusa hadir sebagai system integrator terpercaya yang berfokus pada telekomunikasi, broadband, penyiaran, IoT industri, hingga smart infrastructure. Kami menghubungkan perangkat keras, platform perangkat lunak, dan inteligensi operasional ke dalam satu ekosistem yang terpadu.</p>
<p>Berbekal pengalaman lebih dari 14 tahun di industri, kami tidak hanya menghadirkan teknologi mutakhir, tetapi juga bertindak sebagai mitra yang mendengarkan, memahami tantangan di lapangan, dan mendampingi siklus hidup proyek Anda dari konsultasi hingga pemeliharaan jangka panjang.</p>
`;

const DUMMY_ABOUT_EN = `
<p>Founded in 2012 by experienced engineers from PT Mitra Sinergi Adhitama, PT Wavetek Integra Nusa serves as a trusted system integrator focusing on telecommunications, broadband, broadcasting, industrial IoT, and smart infrastructure. We connect hardware, software platforms, and operational intelligence into one unified ecosystem.</p>
<p>Backed by over 14 years of industry experience, we do not merely deliver cutting-edge technology—we act as a partner who listens, understands field challenges, and supports your project lifecycle from consultation to long-term maintenance.</p>
`;

export default function About_StorySection({ profile }) {
    const { lang } = useLanguage();
    const isEn = lang === "en";

    const companyName = profile?.company_name || "PT. Wavetek Integra Nusa";
    const description = isEn
        ? profile?.about_description_en || DUMMY_ABOUT_EN
        : profile?.about_description_id || DUMMY_ABOUT_ID;

    return (
        <section
            className="px-6 py-16"
            style={{
                backgroundColor: "#F8F9FA",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12">
                {/* Left: Company Name */}
                <div className="md:col-span-4 md:border-r md:border-slate-300 md:pr-8 md:text-right">
                    <h2
                        className="font-bold leading-snug"
                        style={{
                            fontSize: "24px",
                            letterSpacing: "0.02em",
                            color: "#3F7D5F",
                        }}
                    >
                        {companyName}
                    </h2>
                </div>

                {/* Right: Description */}
                <div
                    className="space-y-4 leading-relaxed md:col-span-8 [&_p]:mb-4 last:[&_p]:mb-0"
                    style={{
                        fontSize: "15px",
                        letterSpacing: "0.016em",
                        color: "#2A322E",
                    }}
                    dangerouslySetInnerHTML={{ __html: description }}
                />
            </div>
        </section>
    );
}
