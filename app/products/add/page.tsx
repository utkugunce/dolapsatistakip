"use client";

export const dynamic = 'force-dynamic';

import { useState } from "react";
import { useRouter } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import { addProduct } from "@/lib/products";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function AddProductPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (formData: any, file?: File) => {
        try {
            setIsLoading(true);
            setError(null);

            const productData = {
                ...formData,
                status: 'FOR_SALE',
            };

            await addProduct(productData, file);

            router.push("/products");
        } catch (err) {
            console.error(err);
            setError("Ürün eklenirken bir hata oluştu. Lütfen tekrar deneyin.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="mb-6">
                <Link
                    href="/products"
                    className="text-gray-500 hover:text-gray-900 flex items-center gap-2 text-sm mb-4 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Envantere Dön
                </Link>
                <h1 className="text-2xl font-bold text-gray-900">Yeni Ürün Ekle</h1>
                <p className="text-gray-500 mt-1">Envanterinize yeni bir parça ekleyin.</p>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6 text-sm">
                    {error}
                </div>
            )}

            <ProductForm onSubmit={handleSubmit} isLoading={isLoading} />
        </div>
    );
}
