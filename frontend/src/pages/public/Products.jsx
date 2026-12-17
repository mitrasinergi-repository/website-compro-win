import Products_GridSection from "../../components/public/Products_GridSection";
import Produk_useProductsPage from "../../hooks/Produk_useProductsPage";

export default function Products() {
    const { products, selectedProduct } = Produk_useProductsPage();

    return (
        <Products_GridSection
            items={products}
            selectedId={selectedProduct}
        />
    );
}
