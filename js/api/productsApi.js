const PRODUCTS_ENDPOINT = "/api/products";

const allowedAvailability = new Set([
    "in-stock",
    "limited",
    "out-of-stock",
]);

const safeImagePath =
    /^\.\/assets\/images\/[a-zA-Z0-9._-]+$/;

function isValidProduct(product) {
    if (!product || typeof product !== "object") {
        return false;
    }

    const validComposition =
        Array.isArray(product.composition) &&
        product.composition.every((item) =>
            item &&
            typeof item.flower === "string" &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0
        );

    return (
        typeof product.id === "string" &&
        product.id.length > 0 &&
        typeof product.name === "string" &&
        typeof product.description === "string" &&
        Number.isFinite(product.basePrice) &&
        product.basePrice > 0 &&
        Number.isFinite(product.discountPercent) &&
        product.discountPercent >= 0 &&
        product.discountPercent < 100 &&
        allowedAvailability.has(product.availability) &&
        validComposition &&
        typeof product.image === "string" &&
        safeImagePath.test(product.image)
    );
}

export async function fetchProducts() {
    let response;

    try {
        response = await fetch(PRODUCTS_ENDPOINT, {
            headers: {
                Accept: "application/json",
            },
        });
    } catch (error) {
        throw new Error(
            "Не удалось связаться с сервером. Проверьте, запущен ли Flask."
        );
    }

    if (!response.ok) {
        throw new Error(
            `Сервер вернул ошибку (${response.status}). Попробуйте загрузить каталог ещё раз.`
        );
    }

    let products;

    try {
        products = await response.json();
    } catch {
        throw new Error("Сервер вернул данные в неверном формате.");
    }

    if (!Array.isArray(products) || !products.every(isValidProduct)) {
        throw new Error("Данные каталога имеют неверную структуру.");
    }

    return products;
}