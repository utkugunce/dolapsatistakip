"use client";

import { useState } from "react";
import { X, Loader2, Sparkles, RefreshCw } from "lucide-react";
import Image from "next/image";

interface VirtualTryOnProps {
    isOpen: boolean;
    onClose: () => void;
    productImage: string;
    productTitle: string;
}

export default function VirtualTryOn({
    isOpen,
    onClose,
    productImage,
    productTitle
}: VirtualTryOnProps) {
    const [loading, setLoading] = useState(false);
    const [resultImage, setResultImage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [category, setCategory] = useState<'upper_body' | 'lower_body' | 'dresses'>('dresses');

    const handleTryOn = async () => {
        setLoading(true);
        setError(null);
        setResultImage(null);

        try {
            const response = await fetch('/api/virtual-tryon', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    garmentImage: productImage,
                    category: category
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Bir hata oluştu');
            }

            setResultImage(data.resultImage);
        } catch (err: any) {
            setError(err.message || 'Virtual Try-On işlemi başarısız oldu');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setResultImage(null);
        setError(null);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-[95%] sm:w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* ... Header ... */}

                {/* Content */}
                <div className="flex-1 overflow-auto p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Original Product Image */}
                        <div className="flex flex-col">
                            <h3 className="text-sm font-medium text-gray-600 mb-3">
                                Ürün Fotoğrafı
                            </h3>
                            <div className="relative aspect-[3/4] bg-gray-50 rounded-xl overflow-hidden border border-gray-200 mb-4">
                                <Image
                                    src={productImage}
                                    alt={productTitle}
                                    fill
                                    className="object-contain" // Changed to contain to show full image
                                />
                            </div>

                            {/* Category Selector */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Kıyafet Türü</label>
                                <select
                                    title="Kıyafet Türü Seçimi"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value as any)}
                                    className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                                >
                                    <option value="upper_body">Üst Giyim (Tişört, Gömlek, Kazak)</option>
                                    <option value="dresses">Elbise / Tüm Vücut</option>
                                    <option value="lower_body">Alt Giyim (Pantolon, Etek)</option>
                                </select>
                            </div>
                        </div>

                        {/* ... Result Image ... */}

                        {/* Result or Placeholder */}
                        <div className="flex flex-col">
                            <h3 className="text-sm font-medium text-gray-600 mb-3">
                                Mankende Görünüm
                            </h3>
                            <div className="relative aspect-[3/4] bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl overflow-hidden border border-gray-200 flex items-center justify-center">
                                {loading ? (
                                    <div className="flex flex-col items-center gap-3 text-purple-600">
                                        <Loader2 className="w-10 h-10 animate-spin" />
                                        <p className="text-sm font-medium">AI işliyor...</p>
                                        <p className="text-xs text-gray-500">Bu işlem yaklaşık 15-30 saniye sürer</p>
                                    </div>
                                ) : resultImage ? (
                                    <Image
                                        src={resultImage}
                                        alt="Virtual Try-On Result"
                                        fill
                                        className="object-cover"
                                    />
                                ) : error ? (
                                    <div className="flex flex-col items-center gap-3 text-red-500 p-4 text-center">
                                        <p className="text-sm font-medium">{error}</p>
                                        <button
                                            onClick={handleTryOn}
                                            className="text-xs text-purple-600 hover:underline flex items-center gap-1"
                                        >
                                            <RefreshCw className="w-3 h-3" /> Tekrar Dene
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-3 text-gray-400 p-4 text-center">
                                        <Sparkles className="w-10 h-10" />
                                        <p className="text-sm">
                                            Ürünü mankende görmek için aşağıdaki butona tıklayın
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-100 flex justify-end gap-3">
                    <button
                        onClick={handleClose}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        Kapat
                    </button>
                    <button
                        onClick={handleTryOn}
                        disabled={loading}
                        className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                İşleniyor...
                            </>
                        ) : resultImage ? (
                            <>
                                <RefreshCw className="w-4 h-4" />
                                Yeniden Oluştur
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-4 h-4" />
                                Mankende Görüntüle
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
