"use client";

import { useState } from "react";
import { CATEGORIES, PLATFORMS, Product } from "@/types";
import { Loader2, Upload, X, Sparkles } from "lucide-react";
import { calculateNetProfit } from "@/lib/commission";
import Image from "next/image";

interface ProductFormProps {
    initialData?: Partial<Product>;
    onSubmit: (data: any, file?: File) => Promise<void>;
    isLoading: boolean;
}

export default function ProductForm({ initialData, onSubmit, isLoading }: ProductFormProps) {
    const [formData, setFormData] = useState({
        title: initialData?.title || "",
        description: initialData?.description || "",
        category: initialData?.category || CATEGORIES[0],
        brand: initialData?.brand || "",
        size: initialData?.size || "",
        purchasePrice: initialData?.purchasePrice || 0,
        salePrice: initialData?.salePrice || 0,
        platform: initialData?.platform || PLATFORMS[0],
    });

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isGeneratingLocal, setIsGeneratingLocal] = useState(false);

    const handleGenerateDescription = async () => {
        try {
            setIsGenerating(true);
            let imageBase64 = null;
            if (selectedFile) {
                const reader = new FileReader();
                imageBase64 = await new Promise((resolve) => {
                    reader.onload = (e) => resolve(e.target?.result?.toString().split(',')[1]);
                    reader.readAsDataURL(selectedFile);
                });
            }

            const response = await fetch("/api/generate-description", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: formData.title,
                    brand: formData.brand,
                    category: formData.category,
                    image: imageBase64
                }),
            });

            const data = await response.json();

            if (data.description) {
                setFormData(prev => ({ ...prev, description: data.description }));
            }
        } catch (error) {
            console.error("AI Error:", error);
            alert("AI ile açıklama üretilirken bir hata oluştu.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleGenerateLocalDescription = async () => {
        if (!selectedFile) return;

        try {
            setIsGeneratingLocal(true);
            const reader = new FileReader();
            const imageBase64 = await new Promise((resolve) => {
                reader.onload = (e) => resolve(e.target?.result?.toString());
                reader.readAsDataURL(selectedFile);
            });

            // Set a client-side timeout for the fetch request as well
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 60000); // 60s timeout

            const response = await fetch("/api/ai/generate-local", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    imageUrl: imageBase64
                }),
                signal: controller.signal
            });
            clearTimeout(timeoutId);

            const data = await response.json();

            if (!response.ok) {
                if (data.error && data.error.includes("Moondream Station is not running")) {
                    alert("Moondream Station çalışmıyor veya erişilemiyor. Lütfen terminalden başlatın: python -m moondream_station.launcher ve port 2020'de çalıştığından emin olun.");
                } else {
                    alert(`Hata: ${data.error || 'Bilinmeyen bir hata oluştu.'}`);
                }
                throw new Error(data.error);
            }

            if (data.description) {
                setFormData(prev => ({ ...prev, description: data.description }));
            }
        } catch (error: any) {
            console.error("Local AI Error:", error);
            if (error.name === 'AbortError') {
                alert("İstek zaman aşımına uğradı. Moondream Station yanıt vermiyor.");
            } else {
                alert("Yerel AI ile üretim sırasında bir hata oluştu. Konsol loglarını kontrol edin.");
            }
        } finally {
            setIsGeneratingLocal(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: (name === "purchasePrice" || name === "salePrice") ? parseFloat(value) : value,
        }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onSubmit(formData, selectedFile || undefined);
    };

    const handleAutoScan = async () => {
        if (!selectedFile) return;

        try {
            setIsGenerating(true);
            const reader = new FileReader();
            const imageBase64 = await new Promise((resolve) => {
                reader.onload = (e) => resolve(e.target?.result?.toString().split(',')[1]);
                reader.readAsDataURL(selectedFile);
            });

            const response = await fetch("/api/generate-description", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    image: imageBase64,
                    // Sending empty title/brand/category triggers the Auto-Fill mode in the API
                }),
            });

            const data = await response.json();

            if (data.error) {
                alert("AI Hatası: " + data.error);
                return;
            }

            setFormData(prev => ({
                ...prev,
                title: data.title || prev.title,
                description: data.description || prev.description,
                brand: data.brand !== 'Diğer' ? data.brand : prev.brand,
                category: data.category || prev.category, // You might need to map this to your CATEGORIES enum if strict
            }));

        } catch (error) {
            console.error("Auto Scan Error:", error);
            alert("Otomatik tarama sırasında bir hata oluştu.");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100">

            {/* Image Upload */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ürün Fotoğrafı</label>
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="relative w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center hover:border-indigo-500 transition-colors bg-gray-50 overflow-hidden group">
                            {previewUrl ? (
                                <>
                                    <Image
                                        src={previewUrl}
                                        alt="Preview"
                                        fill
                                        className="object-cover"
                                    />
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            type="button"
                                            title="Fotoğrafı Kaldır"
                                            onClick={() => {
                                                setSelectedFile(null);
                                                setPreviewUrl(null);
                                            }}
                                            className="p-1 bg-white rounded-full text-red-500"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <label className="cursor-pointer flex flex-col items-center justify-center w-full h-full">
                                    <Upload className="w-8 h-8 text-gray-400" />
                                    <span className="text-xs text-gray-500 mt-2">Fotograf Yükle</span>
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                    />
                                </label>
                            )}
                        </div>

                        {/* Auto Scan Button */}
                        {previewUrl && (
                            <button
                                type="button"
                                onClick={handleAutoScan}
                                disabled={isGenerating}
                                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg hover:from-violet-700 hover:to-indigo-700 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isGenerating ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Sparkles className="w-4 h-4 text-yellow-300" />
                                )}
                                <div className="text-left">
                                    <div className="text-sm font-bold">AI ile Doldur</div>
                                    <div className="text-[10px] opacity-90">Başlık, Açıklama, Marka</div>
                                </div>
                            </button>
                        )}
                    </div>
                    <div className="text-sm text-gray-500">
                        <p>Desteklenen formatlar: JPG, PNG</p>
                        <p>Maksimum boyut: 5MB</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Title */}
                <div className="col-span-2">
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">Ürün Başlığı</label>
                    <input
                        type="text"
                        id="title"
                        name="title"
                        required
                        value={formData.title}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                        placeholder="Örn: Zara Kareli Gömlek"
                    />
                </div>

                {/* Category */}
                <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                    <select
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                    >
                        {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>

                {/* Brand */}
                <div>
                    <label htmlFor="brand" className="block text-sm font-medium text-gray-700 mb-1">Marka</label>
                    <input
                        type="text"
                        id="brand"
                        name="brand"
                        value={formData.brand}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                        placeholder="Örn: Zara, H&M"
                    />
                </div>

                {/* Size */}
                <div>
                    <label htmlFor="size" className="block text-sm font-medium text-gray-700 mb-1">Beden</label>
                    <input
                        type="text"
                        id="size"
                        name="size"
                        value={formData.size}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                        placeholder="Örn: M, 38, Standart"
                    />
                </div>

                {/* Purchase Price */}
                <div>
                    <label htmlFor="purchasePrice" className="block text-sm font-medium text-gray-700 mb-1">Alış Fiyatı (₺)</label>
                    <input
                        type="number"
                        id="purchasePrice"
                        name="purchasePrice"
                        required
                        min="0"
                        step="0.01"
                        value={formData.purchasePrice}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                        placeholder="0"
                    />
                </div>

                {/* Sale Price */}
                <div>
                    <label htmlFor="salePrice" className="block text-sm font-medium text-gray-700 mb-1">Satış Fiyatı (₺)</label>
                    <input
                        type="number"
                        id="salePrice"
                        name="salePrice"
                        min="0"
                        step="0.01"
                        value={formData.salePrice}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                        placeholder="0"
                    />
                </div>

                {/* Platform */}
                <div>
                    <label htmlFor="platform" className="block text-sm font-medium text-gray-700 mb-1">Satış Platformu</label>
                    <select
                        id="platform"
                        name="platform"
                        value={formData.platform}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                    >
                        {PLATFORMS.map((plat) => (
                            <option key={plat} value={plat}>{plat}</option>
                        ))}
                    </select>
                </div>

                {/* Profit Calculation Summary */}
                {formData.salePrice > 0 && (
                    <div className="col-span-2 bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <h4 className="text-sm font-semibold text-gray-900 mb-3">Tahmini Kazanç Hesaplaması (Dolap)</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="flex flex-col">
                                <span className="text-xs text-gray-500">Satış Fiyatı</span>
                                <span className="font-medium text-gray-900">₺{formData.salePrice.toFixed(2)}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xs text-gray-500">Kesinti (Komisyon)</span>
                                <span className="font-medium text-red-500">
                                    -₺{calculateNetProfit(formData.salePrice, formData.purchasePrice).commission.toFixed(2)}
                                </span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xs text-gray-500">Net Kâr</span>
                                <span className={`font-bold ${calculateNetProfit(formData.salePrice, formData.purchasePrice).netProfit > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                    ₺{calculateNetProfit(formData.salePrice, formData.purchasePrice).netProfit.toFixed(2)}
                                </span>
                            </div>
                        </div>
                        <p className="text-[10px] text-gray-400 mt-2">*Kargo ücreti alıcıya ait varsayılmıştır.</p>
                    </div>
                )}
            </div>

            {/* Description */}
            <div>
                <div className="flex justify-between items-center mb-1">
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700">Açıklama</label>
                    <button
                        type="button"
                        onClick={handleGenerateDescription}
                        disabled={isGenerating || !formData.title}
                        className="text-xs flex items-center gap-1 text-indigo-600 hover:text-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {isGenerating ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                            <Sparkles className="w-3 h-3" />
                        )}
                        AI ile Yaz
                    </button>
                    <button
                        type="button"
                        onClick={handleGenerateLocalDescription}
                        disabled={isGeneratingLocal || !selectedFile}
                        className="text-xs flex items-center gap-1 text-purple-600 hover:text-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ml-4"
                        title="Bilgisayarınızdaki Moondream AI modelini kullanır"
                    >
                        {isGeneratingLocal ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                            <Sparkles className="w-3 h-3" />
                        )}
                        Yerel AI (Ücretsiz)
                    </button>
                </div>
                <textarea
                    id="description"
                    name="description"
                    rows={4}
                    value={formData.description}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                    placeholder="Ürün detayları, durumu, kusurları vb."
                />
                <p className="text-xs text-gray-400 mt-1 text-right">
                    *Başlık ve marka girildikten sonra AI kullanabilirsiniz.
                </p>
            </div>

            <div className="flex justify-end pt-4">
                <button
                    type="submit"
                    disabled={isLoading}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {isLoading ? "Kaydediliyor..." : "Kaydet"}
                </button>
            </div>
        </form>
    );
}
