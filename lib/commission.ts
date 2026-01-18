/**
 * Calculates the platform commission for Dolap based on the sale price.
 * Rule:
 * - Price < 10,000 TL: 15% commission
 * - Price >= 10,000 TL: Fixed 1,800 TL commission
 */
export function calculateDolapCommission(price: number): number {
    if (price < 0) return 0;

    if (price >= 10000) {
        return 1800;
    }

    // 15% commission
    return price * 0.15;
}

/**
 * Calculates the net profit for a sale.
 * Net Profit = Sale Price - Commission - Shipping (if paid by seller) - Purchase Price
 */
export function calculateNetProfit(
    salePrice: number,
    purchasePrice: number,
    shippingCost: number = 0
): { commission: number; netEarning: number; netProfit: number } {
    const commission = calculateDolapCommission(salePrice);
    const netEarning = salePrice - commission - shippingCost;
    const netProfit = netEarning - purchasePrice;

    return {
        commission,
        netEarning,
        netProfit
    };
}
