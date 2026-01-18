"use client";

import { Product } from "@/types";
import { Edit, Tag, Trash2, Sparkles, BarChart3 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { useState } from "react";
import SaleModal from "./SaleModal";
import VirtualTryOn from "./VirtualTryOn";
import PriceAnalysisModal from "./PriceAnalysisModal";
import { markProductAsSold } from "@/lib/products";
import { useRouter } from "next/navigation";

interface ProductCardProps {
    product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
    const router = useRouter();
    const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
    const [isTryOnOpen, setIsTryOnOpen] = useState(false);

    // Price Analysis State
    const [showPriceAnalysis, setShowPriceAnalysis] = useState(false);
    const [priceAnalysisData, setPriceAnalysisData] = useState<any[] | null>(null);
    const [analyzingPrice, setAnalyzingPrice] = useState(false);
    const [analysisError, setAnalysisError] = useState<string | null>(null);

    const handlePriceAnalysis = async () => {
        if (!product.images || product.images.length === 0) {
            alert("Fiyat analizi için ürün görseli gereklidir.");
            return;
        }

        setShowPriceAnalysis(true);
        if (priceAnalysisData) return; // Don't re-fetch if already have data

        try {
            setAnalyzingPrice(true);
            setAnalysisError(null);

            const response = await fetch('/api/price-comparison', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ imageUrl: product.images[0] })
            });

            const data = await response.json();

            if (!response.ok) {
                setAnalysisError(data.error || "Bir hata oluştu.");
                return;
            }

            setPriceAnalysisData(data.matches);

        } catch (error) {
            setAnalysisError("Bağlantı hatası.");
            console.error(error);
        } finally {
            setAnalyzingPrice(false);
        }
    };

    const handleSaleConfirm = async (saleData: any) => {
        if (product.id) {
            await markProductAsSold(product.id, saleData);
            setIsSaleModalOpen(false);
            window.location.reload(); // Simple reload to refresh state
        }
    };

    const statusColors = {
        'FOR_SALE': 'bg-green-100 text-green-700 border-green-200',
        'SOLD': 'bg-purple-100 text-purple-700 border-purple-200',
        'RESERVED': 'bg-yellow-100 text-yellow-700 border-yellow-200',
    };

    const statusLabels = {
        'FOR_SALE': 'Satışta',
        'SOLD': 'Satıldı',
        'RESERVED': 'Rezerve',
    };

    const handleDelete = async () => {
        if (!product.id) return;

        if (window.confirm('Bu ürünü silmek istediğinize emin misiniz?')) {
            try {
                // Dynamic import to avoid circular dependencies if any, though here it's fine.
                // Assuming deleteProduct is exported from @/lib/products
                const { deleteProduct } = await import("@/lib/products");
                await deleteProduct(product.id);
                window.location.reload();
            } catch (error) {
                console.error("Delete error:", error);
                alert("Ürün silinirken hata oluştu.");
            }
        }
    };

    return (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex flex-col overflow-hidden h-full group">
            {/* Image Area */}
            <div className="relative h-48 w-full bg-gray-50 flex-shrink-0">
                {product.images && product.images.length > 0 ? (
                    <Image
                        src={product.images[0]}
                        alt={product.title}
                        fill
                        className="object-cover"
                    />
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-300">
                        <Tag size={48} />
                    </div>
                )}
                <div className="absolute top-2 right-2">
                    <span className={clsx("text-xs font-semibold px-2 py-1 rounded-full border", statusColors[product.status])}>
                        {statusLabels[product.status]}
                    </span>
                </div>
                {/* Virtual Try-On Button */}
                <div className="absolute bottom-2 right-2 flex gap-2">
                    {product.images && product.images.length > 0 && (
                        <>
                            <button
                                onClick={handlePriceAnalysis}
                                className="p-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:from-blue-700 hover:to-cyan-700"
                                title="Fiyat Analizi"
                            >
                                <BarChart3 size={16} />
                            </button>
                            <button
                                onClick={() => setIsTryOnOpen(true)}
                                className="p-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:from-purple-700 hover:to-pink-700"
                                title="Mankende Görüntüle"
                            >
                                <Sparkles size={16} />
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Content Area */}
            <div className="p-4 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-2">
                    <div>
                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{product.brand}</p>
                        <h3 className="font-semibold text-gray-900 line-clamp-1" title={product.title}>{product.title}</h3>
                    </div>
                </div>

                <div className="text-sm text-gray-500 mb-4 line-clamp-2 flex-1">
                    {product.description || "Açıklama yok."}
                </div>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
                    <div className="flex flex-col">
                        <span className="text-xs text-gray-400">Alış: ₺{product.purchasePrice}</span>
                        {/* Only show profit if sold */}
                        {product.status === 'SOLD' && product.netProfit !== undefined ? (
                            <span className="text-sm font-bold text-emerald-600">
                                Kâr: ₺{product.netProfit}
                            </span>
                        ) : (
                            <span className="text-sm font-bold text-gray-900">
                                {product.salePrice ? `₺${product.salePrice}` : '-'}
                            </span>
                        )}
                    </div>

                    <div className="flex gap-2">
                        {product.status === 'FOR_SALE' && (
                            <button
                                onClick={() => setIsSaleModalOpen(true)}
                                className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors text-xs font-medium"
                                title="Satıldı İşaretle"
                            >
                                Satıldı
                            </button>
                        )}
                        <Link
                            href={`/products/edit/${product.id}`}
                            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                            <Edit size={18} />
                        </Link>
                        <button
                            onClick={handleDelete}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Sil"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                </div>
            </div>

            <SaleModal
                product={product}
                isOpen={isSaleModalOpen}
                onClose={() => setIsSaleModalOpen(false)}
                onConfirm={handleSaleConfirm}
            />

            {product.images && product.images.length > 0 && (
                <VirtualTryOn
                    isOpen={isTryOnOpen}
                    onClose={() => setIsTryOnOpen(false)}
                    productImage={product.images[0]}
                    productTitle={product.title}
                />
            )}

            <PriceAnalysisModal
                isOpen={showPriceAnalysis}
                onClose={() => setShowPriceAnalysis(false)}
                matches={priceAnalysisData}
                loading={analyzingPrice}
                error={analysisError}
                productTitle={product.title}
            />
        </div>
    );
}
