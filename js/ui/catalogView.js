import {
    calculateCurrentPrice,
    formatPrice,
} from "../utils/pricing.js";

const availabilityLabels = {
    "in-stock": "In stock",
    limited: "Limited stock",
    "out-of-stock": "Currently unavailable",
};

function createActionLink({
    className,
    label,
    text = "",
    disabled = false,
    action = "",
    productId = "",
}) {
    const link = document.createElement("a");
    link.href = "#gallery";
    link.className = className;
    link.setAttribute("aria-label", label);

    if (text) {
        link.textContent = text;
    }

    if (action) {
        link.dataset.productAction = action;
        link.dataset.productId = productId;
    }

    if (disabled) {
        link.setAttribute("aria-disabled", "true");
        link.tabIndex = -1;
        link.dataset.placeholderControl = "true";
        link.classList.add("is-disabled");
    }

    return link;
}

function createFavoriteButton(product, favoriteIds) {
    const isFavorite = favoriteIds.has(product.id);
    const button = document.createElement("button");

    button.type = "button";
    button.className = isFavorite
        ? "product-favorite fa-solid fa-heart is-favorite"
        : "product-favorite fa-regular fa-heart";

    button.setAttribute(
        "aria-label",
        isFavorite
            ? `Remove the bouquet ${product.name} from my favourite`
            : `Add the bouquet ${product.name} to my favourite`
    );
    button.setAttribute("aria-pressed", String(isFavorite));
    button.dataset.productAction = "favorite";
    button.dataset.productId = product.id;

    return button;
}

function createProductCard(product, favoriteIds) {
    const isUnavailable = product.availability === "out-of-stock";

    const card = document.createElement("div");
    card.className = "box";

    if (isUnavailable) {
        card.classList.add("is-unavailable");
    }

    if (product.discountPercent > 0) {
        const discount = document.createElement("span");
        discount.className = "discount";
        discount.textContent = `-${product.discountPercent}%`;
        card.append(discount);
    }

    const imageContainer = document.createElement("div");
    imageContainer.className = "image";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;
    image.loading = "lazy";
    imageContainer.append(image);

    const actions = document.createElement("div");
    actions.className = "icons";

    actions.append(
        createFavoriteButton(product, favoriteIds),
        createCartButton(product),
        createActionLink({
            className: "cart-btn product-details-button",
            label: `View details for ${product.name}`,
            text: "Details",
            action: "details",
            productId: product.id,
        })
    );

    imageContainer.append(actions);

    const content = document.createElement("div");
    content.className = "box-content";

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("div");
    price.className = "price";
    price.append(formatPrice(calculateCurrentPrice(product)));

    if (product.discountPercent > 0) {
        const basePrice = document.createElement("span");
        basePrice.textContent = formatPrice(product.basePrice);
        price.append(" ", basePrice);
    }

    const availability = document.createElement("p");
    availability.className = "availability";
    availability.textContent = availabilityLabels[product.availability];

    content.append(name, price, availability);
    card.append(imageContainer, content);

    return card;
}

export function showLoading(elements) {
    elements.grid.replaceChildren();
    elements.status.hidden = false;
    elements.status.textContent = "Loading bouquets...";
    elements.empty.hidden = true;
    elements.error.hidden = true;
}

export function showEmpty(elements) {
    elements.grid.replaceChildren();
    elements.status.hidden = true;
    elements.empty.hidden = false;
    elements.error.hidden = true;
}

export function showError(elements, message) {
    elements.grid.replaceChildren();
    elements.status.hidden = true;
    elements.empty.hidden = true;
    elements.errorMessage.textContent = message;
    elements.error.hidden = false;
}

export function renderProducts(elements, products, favoriteIds) {
    elements.grid.replaceChildren();
    elements.status.hidden = true;
    elements.empty.hidden = true;
    elements.error.hidden = true;

    const cards = products.map((product) =>
        createProductCard(product, favoriteIds)
    );

    elements.grid.append(...cards);
}

export function renderFavoriteProducts(elements, products, favoriteIds) {
    elements.favoritesGrid.replaceChildren();

    if (products.length === 0) {
        elements.favoritesEmpty.hidden = false;
        return;
    }

    elements.favoritesEmpty.hidden = true;

    const cards = products.map((product) =>
        createProductCard(product, favoriteIds)
    );

    elements.favoritesGrid.append(...cards);
}

function createCartButton(product) {
    const isUnavailable = product.availability === "out-of-stock";
    const button = document.createElement("button");

    button.type = "button";
    button.className = "cart-btn product-cart-button";
    button.textContent = "buy";
    button.dataset.productId = product.id;

    if (isUnavailable) {
        button.disabled = true;
        button.textContent = "sold out";
        button.setAttribute("aria-label", `${product.name} is unavailable`);
    } else {
        button.dataset.productAction = "add-to-cart";
        button.setAttribute("aria-label", `Add ${product.name} to cart`);
    }

    return button;
}