export type ProductStatus = 'FOR_SALE' | 'SOLD' | 'RESERVED';

export interface Product {
    id?: string;
    title: string;
    description: string;
    category: string;
    brand: string;
    size: string;
    purchasePrice: number;
    salePrice?: number;
    platformFee?: number;
    shippingCost?: number;
    netProfit?: number;
    status: ProductStatus;
    images: string[];
    platform: string;
    listingDate: any; // Firestore Timestamp
    soldDate?: any; // Firestore Timestamp
    createdAt?: any;
}

export const CATEGORIES = [
    'Elbise', 'Tişört', 'Gömlek', 'Pantolon', 'Etek', 'Ayakkabı', 'Çanta', 'Aksesuar', 'Dış Giyim', 'Diğer'
];

export const PLATFORMS = [
    'Dolap', 'Gardrops', 'Letgo', 'Sahibinden', 'Vinted', 'Diğer'
];
