import About_HeroSection from "../../components/public/About_HeroSection";
import About_StorySection from "../../components/public/About_StorySection";
import About_ValuesSection from "../../components/public/About_ValuesSection";
import About_VisionMissionSection from "../../components/public/About_VisionMissionSection";
import Home_CtaSection from "../../components/public/Home_CtaSection";
import Shared_useCompanyProfile from "../../hooks/Shared_useCompanyProfile";

export default function About() {
    const { profile, values } = Shared_useCompanyProfile();

    return (
        <div
            style={{
                backgroundColor: "#F8F9FA",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <About_HeroSection profile={profile} />
            <About_StorySection profile={profile} />
            <About_ValuesSection items={values} />
            <About_VisionMissionSection profile={profile} />
            <Home_CtaSection />
        </div>
    );
}
