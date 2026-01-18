import { useState, useEffect } from "react";
import { X, Loader2, Calculator } from "lucide-react";
import { Product } from "@/types";
import { calculateNetProfit } from "@/lib/commission";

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
        shippingCost: 0,
        buyerPaysShipping: true, // Default: Buyer pays
    });

    const [calculations, setCalculations] = useState({
        commission: 0,
        netEarning: 0,
        netProfit: 0
    });

    useEffect(() => {
        if (isOpen) {
            // Reset form when opening
            setFormData({
                salePrice: 0,
                shippingCost: 0,
                buyerPaysShipping: true
            });
        }
    }, [isOpen]);

    // Auto-calculate whenever inputs change
    useEffect(() => {
        const effectiveShippingCost = formData.buyerPaysShipping ? 0 : formData.shippingCost;

        const result = calculateNetProfit(
            formData.salePrice,
            product.purchasePrice || 0,
            effectiveShippingCost
        );

        setCalculations(result);

    }, [formData.salePrice, formData.shippingCost, formData.buyerPaysShipping, product.purchasePrice]);


    if (!isOpen) return null;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : (parseFloat(value) || 0),
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setIsLoading(true);
            await onConfirm({
                salePrice: formData.salePrice,
                platformFee: calculations.commission, // Save calculating fee
                shippingCost: formData.buyerPaysShipping ? 0 : formData.shippingCost, // Only save if seller paid
                netProfit: calculations.netProfit,
                soldDate: new Date(),
            });
        } catch (error) {
            console.error(error);
            alert("Satış kaydedilirken bir hata oluştu. Lütfen bağlantınızı kontrol edip tekrar deneyin.");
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
                            value={formData.salePrice || ''}
                            onChange={handleInputChange}
                            placeholder="0"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>

                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-100 space-y-2">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Dolap Komisyonu:</span>
                            <span className="font-medium text-gray-900">₺{calculations.commission.toFixed(2)}</span>
                        </div>
                        <div className="text-xs text-blue-600">
                            *10.000₺ altı %15, üzeri sabit 1.800₺
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="buyerPaysShipping"
                                name="buyerPaysShipping"
                                checked={formData.buyerPaysShipping}
                                onChange={handleInputChange}
                                className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                            />
                            <label htmlFor="buyerPaysShipping" className="text-sm text-gray-700">Kargoyu Alıcı Öder</label>
                        </div>

                        {!formData.buyerPaysShipping && (
                            <div>
                                <label htmlFor="shippingCost" className="block text-sm font-medium text-gray-700 mb-1">Kargo Maliyeti (₺)</label>
                                <input
                                    type="number"
                                    id="shippingCost"
                                    name="shippingCost"
                                    min="0"
                                    step="0.01"
                                    value={formData.shippingCost || ''}
                                    onChange={handleInputChange}
                                    placeholder="0"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                        )}
                    </div>

                    <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-500">Alış Fiyatı</span>
                            <span className="text-sm font-medium text-gray-900">-₺{product.purchasePrice}</span>
                        </div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-500">Kesintiler (Komisyon + Kargo)</span>
                            <span className="text-sm font-medium text-red-500">
                                -₺{(calculations.commission + (formData.buyerPaysShipping ? 0 : formData.shippingCost)).toFixed(2)}
                            </span>
                        </div>
                        <div className="flex items-center justify-between mb-2 pt-2 border-t border-gray-200 border-dashed">
                            <span className="text-sm text-gray-700">Elde Edilecek Tutar</span>
                            <span className="text-sm font-bold text-gray-900">
                                ₺{calculations.netEarning.toFixed(2)}
                            </span>
                        </div>

                        <div className="border-t border-gray-200 my-2 pt-2 flex items-center justify-between">
                            <span className="text-sm font-bold text-gray-900">Net Kâr</span>
                            <span className={`text-lg font-bold ${calculations.netProfit > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                ₺{calculations.netProfit.toFixed(2)}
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
