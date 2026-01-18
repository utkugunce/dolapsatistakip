"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { getProduct, updateProduct } from "@/lib/products";
import ProductForm from "@/components/ProductForm";
import { Product } from "@/types";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

export default function EditProductPage() {
    const router = useRouter();
    const params = useParams();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchProduct = async () => {
            if (params.id) {
                try {
                    const data = await getProduct(params.id as string);
                    setProduct(data);
                } catch (error) {
                    console.error("Error fetching product:", error);
                    alert("Ürün yüklenirken hata oluştu.");
                } finally {
                    setLoading(false);
                }
            }
        };

        fetchProduct();
    }, [params.id]);

    const handleUpdate = async (formData: any, file?: File) => {
        if (!product?.id) return;

        try {
            setSaving(true);
            await updateProduct(product.id, formData, file);
            router.push("/"); // Redirect to home/inventory
            router.refresh();
        } catch (error) {
            console.error("Error updating product:", error);
            alert("Ürün güncellenirken hata oluştu.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4">
                <p className="text-gray-500">Ürün bulunamadı.</p>
                <Link href="/" className="text-indigo-600 hover:underline">
                    Anasayfaya Dön
                </Link>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4 max-w-2xl">
                <div className="mb-6 flex items-center gap-4">
                    <Link
                        href="/"
                        className="p-2 hover:bg-white rounded-full transition-colors text-gray-500"
                    >
                        <ArrowLeft size={24} />
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-900">Ürünü Düzenle</h1>
                </div>

                <ProductForm
                    initialData={product}
                    onSubmit={handleUpdate}
                    isLoading={saving}
                />
            </div>
        </main>
    );
}
