import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Shared_useProducts from "./Shared_useProducts";

export default function Produk_useProductsPage() {
    const [searchParams] = useSearchParams();
    const selectedProduct = searchParams.get("product");
    const { products, loading } = Shared_useProducts();

    useEffect(() => {
        if (selectedProduct) {
            const el = document.getElementById(`product-${selectedProduct}`);
            el?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    }, [selectedProduct, products]);

    return { products, selectedProduct, loading };
}
