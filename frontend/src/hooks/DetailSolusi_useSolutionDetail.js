import { useParams } from "react-router-dom";
import Shared_useSolutions from "./Shared_useSolutions";

export default function DetailSolusi_useSolutionDetail() {
    const { id } = useParams();
    const { solutions, loading } = Shared_useSolutions();

    const solution =
        solutions.find((item) => String(item.id) === String(id)) || null;
    const otherSolutions = solutions.filter(
        (item) => String(item.id) !== String(id),
    );

    return { solution, otherSolutions, loading };
}
