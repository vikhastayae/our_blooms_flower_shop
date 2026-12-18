export function calculateCurrentPrice(product) {
    const multiplier = 1 - product.discountPercent / 100;

    return Math.round(
        (product.basePrice * multiplier + Number.EPSILON) * 100
    ) / 100;
}

export function formatPrice(amount) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(amount);
}