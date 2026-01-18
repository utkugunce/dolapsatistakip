"use client";

import { useState } from 'react';
import { X, ExternalLink, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import Image from 'next/image';

interface Match {
    title: string;
    price: number | null;
    currency: string | null;
    source: string;
    thumbnail: string;
    link: string;
    price_formatted: string | null;
}

interface PriceAnalysisModalProps {
    isOpen: boolean;
    onClose: () => void;
    matches: Match[] | null;
    loading: boolean;
    error: string | null;
    productTitle: string;
}

export default function PriceAnalysisModal({ isOpen, onClose, matches, loading, error, productTitle }: PriceAnalysisModalProps) {
    if (!isOpen) return null;

    // Calculate stats
    const prices = matches?.map(m => m.price).filter((p): p is number => p !== null) || [];
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
    const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
    const avgPrice = prices.length > 0 ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Piyasa Fiyat Analizi</h2>
                        <p className="text-sm text-gray-500">{productTitle}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors" aria-label="Kapat">
                        <X className="w-6 h-6 text-gray-500" />
                    </button>
                </div>

                {/* Content */}
                <div className="overflow-y-auto p-6 flex-1">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-64 space-y-4">
                            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                            <p className="text-gray-500 font-medium">İnternet taranıyor ve fiyatlar analiz ediliyor...</p>
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center justify-center h-64 text-center space-y-2">
                            <AlertCircle className="w-12 h-12 text-red-500" />
                            <p className="text-gray-900 font-medium">Analiz Hatası</p>
                            <p className="text-gray-500 text-sm max-w-md">{error}</p>
                        </div>
                    ) : matches && matches.length > 0 ? (
                        <div className="space-y-8">

                            {/* Stats Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                    <p className="text-sm text-blue-600 font-medium mb-1">Ortalama Fiyat</p>
                                    <p className="text-2xl font-bold text-blue-900">
                                        {avgPrice.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                                    </p>
                                </div>
                                <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                                    <p className="text-sm text-green-600 font-medium mb-1">En Düşük Fiyat</p>
                                    <p className="text-2xl font-bold text-green-900 flex items-center gap-2">
                                        {minPrice.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                                        <TrendingDown className="w-5 h-5" />
                                    </p>
                                </div>
                                <div className="bg-red-50 p-4 rounded-xl border border-red-100">
                                    <p className="text-sm text-red-600 font-medium mb-1">En Yüksek Fiyat</p>
                                    <p className="text-2xl font-bold text-red-900 flex items-center gap-2">
                                        {maxPrice.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                                        <TrendingUp className="w-5 h-5" />
                                    </p>
                                </div>
                            </div>

                            {/* Similar Products List */}
                            <div>
                                <h3 className="text-lg font-semibold mb-4 text-gray-900">Bulunan Benzer Ürünler</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {matches.map((match, idx) => (
                                        <a
                                            key={idx}
                                            href={match.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group block bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-all hover:-translate-y-1"
                                        >
                                            <div className="relative h-48 w-full bg-gray-100">
                                                <Image
                                                    src={match.thumbnail}
                                                    alt={match.title}
                                                    fill
                                                    className="object-contain p-2"
                                                />
                                            </div>
                                            <div className="p-4">
                                                <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide font-semibold">{match.source}</p>
                                                <h4 className="text-sm font-medium text-gray-900 line-clamp-2 mb-2 group-hover:text-blue-600 transition-colors">
                                                    {match.title}
                                                </h4>
                                                <div className="flex justify-between items-end mt-auto">
                                                    <p className="text-lg font-bold text-gray-900">
                                                        {match.price_formatted || 'Fiyat Yok'}
                                                    </p>
                                                    <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
                                                </div>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            </div>

                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-64 text-center">
                            <p className="text-gray-500">Benzer ürün veya fiyat bilgisi bulunamadı.</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t bg-gray-50 text-center text-xs text-gray-400">
                    Google Lens & SerpApi altyapısı kullanılarak analiz edilmiştir.
                </div>
            </div>
        </div>
    );
}
