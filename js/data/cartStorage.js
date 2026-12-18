const CART_KEY = "ourBlooms:v1:cart";

export function loadCartItems() {
    let savedValue;

    try {
        savedValue = localStorage.getItem(CART_KEY);
    } catch {
        return { items: [], available: false };
    }

    if (savedValue === null) {
        return { items: [], available: true };
    }

    let parsedValue;

    try {
        parsedValue = JSON.parse(savedValue);
    } catch {
        return { items: [], available: false };
    }

    if (!Array.isArray(parsedValue)) {
        return { items: [], available: false };
    }

    const quantitiesByProduct = new Map();

    for (const item of parsedValue) {
        if (
            !item ||
            typeof item.productId !== "string" ||
            !Number.isInteger(item.quantity) ||
            item.quantity < 1
        ) {
            continue;
        }

        const currentQuantity = quantitiesByProduct.get(item.productId) ?? 0;
        quantitiesByProduct.set(
            item.productId,
            currentQuantity + item.quantity
        );
    }

    const items = [...quantitiesByProduct.entries()].map(
        ([productId, quantity]) => ({ productId, quantity })
    );

    return { items, available: true };
}

export function saveCartItems(items) {
    try {
        const validItems = items.filter(
            (item) =>
                item &&
                typeof item.productId === "string" &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0
        );

        localStorage.setItem(CART_KEY, JSON.stringify(validItems));
        return true;
    } catch {
        return false;
    }
}