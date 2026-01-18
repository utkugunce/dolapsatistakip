"use client";

import { useState } from "react";
import { X, Loader2, Calculator } from "lucide-react";
import { Product } from "@/types";

interface SaleModalProps {
    product: Product;
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (saleData: any) => Promise<void>;
}

export default function SaleModal({ product, isOpen, onClose, onConfirm }: SaleModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        salePrice: 0,
        platformFee: 0,
        shippingCost: 0,
    });

    if (!isOpen) return null;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: parseFloat(value) || 0,
        }));
    };

    const calculateProfit = () => {
        const revenue = formData.salePrice;
        const cost = product.purchasePrice || 0;
        const expenses = formData.platformFee + formData.shippingCost;
        return revenue - cost - expenses;
    };

    const netProfit = calculateProfit();
    const isProfitable = netProfit > 0;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setIsLoading(true);
            await onConfirm({
                ...formData,
                netProfit,
                soldDate: new Date(),
            });
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">Satışı Tamamla</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600" title="Kapat">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-600 mb-4">
                        <span className="font-semibold text-gray-900">{product.title}</span> için satış detaylarını giriniz.
                    </div>

                    <div>
                        <label htmlFor="salePrice" className="block text-sm font-medium text-gray-700 mb-1">Satış Fiyatı (₺)</label>
                        <input
                            type="number"
                            id="salePrice"
                            name="salePrice"
                            required
                            min="0"
                            step="0.01"
                            value={formData.salePrice}
                            onChange={handleInputChange}
                            placeholder="0"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="platformFee" className="block text-sm font-medium text-gray-700 mb-1">Komisyon (₺)</label>
                            <input
                                type="number"
                                id="platformFee"
                                name="platformFee"
                                min="0"
                                step="0.01"
                                value={formData.platformFee}
                                onChange={handleInputChange}
                                placeholder="0"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>
                        <div>
                            <label htmlFor="shippingCost" className="block text-sm font-medium text-gray-700 mb-1">Kargo (₺)</label>
                            <input
                                type="number"
                                id="shippingCost"
                                name="shippingCost"
                                min="0"
                                step="0.01"
                                value={formData.shippingCost}
                                onChange={handleInputChange}
                                placeholder="0"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>
                    </div>

                    <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-500">Alış Fiyatı</span>
                            <span className="text-sm font-medium text-gray-900">-₺{product.purchasePrice}</span>
                        </div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-500">Giderler (Komisyon + Kargo)</span>
                            <span className="text-sm font-medium text-red-500">-₺{formData.platformFee + formData.shippingCost}</span>
                        </div>
                        <div className="border-t border-gray-200 my-2 pt-2 flex items-center justify-between">
                            <span className="text-sm font-bold text-gray-900">Net Kâr</span>
                            <span className={`text-lg font-bold ${isProfitable ? 'text-emerald-600' : 'text-red-600'}`}>
                                ₺{netProfit.toFixed(2)}
                            </span>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 mt-4"
                    >
                        {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
                        {isLoading ? "Kaydediliyor..." : "Satışı Onayla"}
                    </button>
                </form>
            </div>
        </div>
    );
}
