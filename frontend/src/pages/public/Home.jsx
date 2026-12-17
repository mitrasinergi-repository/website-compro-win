import Home_AboutSection from "../../components/public/Home_AboutSection";
import Home_ClientsSection from "../../components/public/Home_ClientsSection";
import Home_CtaSection from "../../components/public/Home_CtaSection";
import Home_GallerySection from "../../components/public/Home_GallerySection";
import Home_HeroSection from "../../components/public/Home_HeroSection";
import Home_PartnersSection from "../../components/public/Home_PartnersSection";
import Home_ProductsSection from "../../components/public/Home_ProductsSection";
import Home_ProjectsSection from "../../components/public/Home_ProjectsSection";
import Home_ServicesSection from "../../components/public/Home_ServicesSection";
import Home_SolutionsSection from "../../components/public/Home_SolutionsSection";
import Home_useHomeData from "../../hooks/Home_useHomeData";
import { useLanguage } from "../../i18n/LanguageContext";

export default function Home() {
    const { pick } = useLanguage();
    const {
        profile,
        products,
        solutions,
        services,
        projects,
        clients,
        partners,
        gallery,
    } = Home_useHomeData();

    return (
        <div>
            <Home_HeroSection
                tagline={pick(profile, "tagline")}
                subtitle={pick(profile, "tagline_subtitle")}
                bgImage="https://placehold.co/1600x700/1C2A23/3F7D5F?text=Wavetek+Hero"
            />
            <Home_AboutSection
                companyName={profile.company_name}
                description={pick(profile, "about_description")}
                videoUrl={profile.company_profile_video_url}
            />
            <Home_ProductsSection items={products} />
            <Home_SolutionsSection items={solutions} />
            <Home_ServicesSection items={services} />
            <Home_ProjectsSection items={projects} />
            <Home_ClientsSection items={clients} />
            <Home_PartnersSection items={partners} />
            <Home_GallerySection items={gallery} />
            <Home_CtaSection />
        </div>
    );
}
