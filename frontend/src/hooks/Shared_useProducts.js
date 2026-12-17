import { useEffect, useState } from "react";
import { apiClient } from "../api/client";

const DUMMY_PRODUCTS = Array.from({ length: 6 }, (_, i) => ({
    id: i + 1,
    category_id: "Telecom & Network",
    category_en: "Telecom & Network",
    name_id: `Wavetek Pro Series ${i + 1}`,
    name_en: `Wavetek Pro Series ${i + 1}`,
    description_id:
        "Perangkat keras berkecepatan tinggi dengan keandalan operasional 24/7.",
    description_en: "High-speed hardware with 24/7 operational reliability.",
    image_url: `https://placehold.co/600x360/EEF3F0/3F7D5F?text=Product+${i + 1}`,
}));

let cachedProducts = null;
let inflightPromise = null;

function fetchProductsOnce() {
    if (cachedProducts !== null) {
        return Promise.resolve(cachedProducts);
    }
    if (!inflightPromise) {
        inflightPromise = apiClient
            .get("/public/products")
            .then((res) => {
                if (Array.isArray(res?.data) && res.data.length > 0) {
                    cachedProducts = res.data;
                } else {
                    cachedProducts = DUMMY_PRODUCTS;
                }
                return cachedProducts;
            })
            .catch(() => {
                cachedProducts = DUMMY_PRODUCTS;
                return cachedProducts;
            })
            .finally(() => {
                inflightPromise = null;
            });
    }
    return inflightPromise;
}

export default function Shared_useProducts() {
    const [products, setProducts] = useState(cachedProducts ?? DUMMY_PRODUCTS);
    const [loading, setLoading] = useState(cachedProducts === null);

    useEffect(() => {
        let active = true;

        fetchProductsOnce().then((data) => {
            if (!active) return;
            setProducts(data);
            setLoading(false);
        });

        return () => {
            active = false;
        };
    }, []);

    return { products, loading };
}
