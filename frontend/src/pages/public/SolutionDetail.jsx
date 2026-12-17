import Solution_DetailContent from "../../components/public/Solution_DetailContent";
import DetailSolusi_useSolutionDetail from "../../hooks/DetailSolusi_useSolutionDetail";

export default function SolutionDetail() {
    const { solution, otherSolutions, loading } =
        DetailSolusi_useSolutionDetail();

    if (loading) {
        return (
            <div className="px-6 pt-36 pb-20 text-center text-sm text-slate-500">
                Memuat detail solusi...
            </div>
        );
    }

    return (
        <Solution_DetailContent
            solution={solution}
            otherSolutions={otherSolutions}
        />
    );
}
