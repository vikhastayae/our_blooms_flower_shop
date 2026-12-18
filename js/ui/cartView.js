import {
    calculateCurrentPrice,
    formatPrice,
} from "../utils/pricing.js";

function createQuantityButton(label, action, productId, text, disabled = false) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cart-quantity-button";
    button.textContent = text;
    button.setAttribute("aria-label", label);
    button.dataset.cartAction = action;
    button.dataset.productId = productId;
    button.disabled = disabled;
    return button;
}

export function renderCart(elements, products, items) {
    const productsById = new Map(
        products.map((product) => [product.id, product])
    );

    const validItems = items.filter((item) =>
        productsById.has(item.productId)
    );

    elements.items.replaceChildren();

    if (validItems.length === 0) {
        elements.empty.hidden = false;
        elements.summary.hidden = true;
        elements.status.hidden = true;
        return;
    }

    elements.empty.hidden = true;
    elements.summary.hidden = false;
    elements.status.hidden = true;

    let totalQuantity = 0;
    let subtotal = 0;

    for (const item of validItems) {
        const product = productsById.get(item.productId);
        const unitPrice = calculateCurrentPrice(product);
        const lineTotal = unitPrice * item.quantity;
        const isUnavailable = product.availability === "out-of-stock";

        totalQuantity += item.quantity;
        subtotal += lineTotal;

        const row = document.createElement("article");
        row.className = "cart-item";

        const image = document.createElement("img");
        image.className = "cart-item-image";
        image.src = product.image;
        image.alt = product.name;
        image.loading = "lazy";

        const details = document.createElement("div");
        details.className = "cart-item-details";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = `${formatPrice(unitPrice)} each`;

        const linePrice = document.createElement("p");
        linePrice.className = "cart-item-total";
        linePrice.textContent = formatPrice(lineTotal);

        if (isUnavailable) {
            const stockMessage = document.createElement("p");
            stockMessage.className = "cart-item-unavailable";
            stockMessage.textContent = "Currently unavailable";
            details.append(stockMessage);
        }

        details.append(name, price, linePrice);

        const controls = document.createElement("div");
        controls.className = "cart-item-controls";

        const decrease = createQuantityButton(
            `Decrease quantity of ${product.name}`,
            "decrease",
            product.id,
            "−",
            item.quantity <= 1
        );

        const quantity = document.createElement("span");
        quantity.className = "cart-item-quantity";
        quantity.textContent = String(item.quantity);

        const increase = createQuantityButton(
            `Increase quantity of ${product.name}`,
            "increase",
            product.id,
            "+",
            isUnavailable
        );

        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "cart-item-remove";
        remove.textContent = "Remove";
        remove.dataset.cartAction = "remove";
        remove.dataset.productId = product.id;

        controls.append(decrease, quantity, increase, remove);
        row.append(image, details, controls);
        elements.items.append(row);
    }

    elements.quantity.textContent = String(totalQuantity);
    elements.subtotal.textContent = formatPrice(subtotal);
}