"use client";

import { useState } from "react";
import { CATEGORIES, PLATFORMS, Product } from "@/types";
import { Loader2, Upload, X, Sparkles } from "lucide-react";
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
        platform: initialData?.platform || PLATFORMS[0],
    });

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);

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
        } finally {
            setIsGenerating(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === "purchasePrice" ? parseFloat(value) : value,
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

    return (
        <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-xl shadow-sm border border-gray-100">

            {/* Image Upload */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ürün Fotoğrafı</label>
                <div className="flex items-center gap-4">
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
