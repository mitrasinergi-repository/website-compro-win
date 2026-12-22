import SolutionDetails_CtaSection from "../../components/public/SolutionDetails_CtaSection";
import SolutionDetails_HeroSection from "../../components/public/SolutionDetails_HeroSection";
import SolutionDetails_ProductsSection from "../../components/public/SolutionDetails_ProductsSection";
import DetailSolusi_useSolutionDetail from "../../hooks/DetailSolusi_useSolutionDetail";
import Shared_useProducts from "../../hooks/Shared_useProducts";
import { useLanguage } from "../../i18n/LanguageContext";

export default function SolutionDetail() {
    const { solution, loading } = DetailSolusi_useSolutionDetail();
    const { products } = Shared_useProducts();
    const { pick } = useLanguage();

    if (loading) {
        return (
            <div className="px-6 pt-36 pb-20 text-center text-sm text-slate-500">
                Memuat detail solusi...
            </div>
        );
    }

    const solutionTitle =
        pick(solution, "title") || "Network Design & FTTx Engineering";

    return (
        <div>
            <SolutionDetails_HeroSection solution={solution} />
            <SolutionDetails_ProductsSection
                solutionTitle={solutionTitle}
                products={products}
            />
            <SolutionDetails_CtaSection />
        </div>
    );
}
