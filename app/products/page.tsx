"use client";

export const dynamic = 'force-dynamic';

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Loader2 } from "lucide-react";
import { getProducts } from "@/lib/products";
import { Product } from "@/types";
import ProductCard from "@/components/ProductCard";

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchProducts() {
            try {
                const data = await getProducts();
                setProducts(data);
            } catch (error) {
                console.error("Failed to fetch products", error);
            } finally {
                setLoading(false);
            }
        }

        fetchProducts();
    }, []);

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Envanter ({products.length})</h1>
                <Link
                    href="/products/add"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    Yeni Ürün Ekle
                </Link>
            </div>

            {products.length === 0 ? (
                <div className="bg-white p-12 rounded-xl border border-gray-200 border-dashed flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                        <Plus className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">Henüz ürün eklenmemiş</h3>
                    <p className="text-gray-500 mt-1 max-w-sm">
                        Satışını yapmak istediğiniz ürünleri envantere ekleyerek takibini yapabilirsiniz.
                    </p>
                    <Link
                        href="/products/add"
                        className="mt-6 text-indigo-600 font-medium hover:text-indigo-700 hover:underline"
                    >
                        İlk ürününü ekle &rarr;
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
}
