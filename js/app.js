import { fetchProducts } from "./api/productsApi.js";
import {
    renderFavoriteProducts,
    renderProducts,
    showEmpty,
    showError,
    showLoading,
} from "./ui/catalogView.js";
import { filterAndSortProducts } from "./ui/catalogControls.js";
import { createProductDialog } from "./ui/productDialog.js";
import {
    loadFavoriteIds,
    saveFavoriteIds,
} from "./data/storage.js";
import {
    loadCartItems,
    saveCartItems,
} from "./data/cartStorage.js";
import { renderCart } from "./ui/cartView.js";
import { calculateCurrentPrice, formatPrice } from "./utils/pricing.js";
import { initializeForms } from "./ui/forms.js";

const elements = {
    grid: document.getElementById("product-grid"),
    status: document.getElementById("catalog-status"),
    empty: document.getElementById("catalog-empty"),
    error: document.getElementById("catalog-error"),
    errorMessage: document.getElementById("catalog-error-message"),
    // retry: document.getElementById("catalog-retry"),

    search: document.getElementById("product-search"),
    sort: document.getElementById("product-sort"),
    availability: document.getElementById("availability-filter"),
    reset: document.getElementById("catalog-reset"),
    resultsCount: document.getElementById("catalog-results-count"),

    favoritesSection: document.getElementById("favorites"),
    favoritesLink: document.getElementById("favorites-link"),
    favoritesCount: document.getElementById("favorites-count"),
    favoritesGrid: document.getElementById("favorites-grid"),
    favoritesEmpty: document.getElementById("favorites-empty"),
    favoritesStatus: document.getElementById("favorites-status"),
    favoritesStorageNotice: document.getElementById(
        "favorites-storage-notice"
    ),

    cartSection: document.getElementById("cart"),
    cartLink: document.getElementById("cart-link"),
    cartCount: document.getElementById("cart-count"),
    cartStorageNotice: document.getElementById("cart-storage-notice"),
    cartStatus: document.getElementById("cart-status"),
    cartEmpty: document.getElementById("cart-empty"),
    cartItems: document.getElementById("cart-items"),
    cartSummary: document.getElementById("cart-summary"),
    cartQuantity: document.getElementById("cart-quantity"),
    cartSubtotal: document.getElementById("cart-subtotal"),
    // cartRetry: document.getElementById("cart-retry"),

    checkoutForm: document.getElementById("checkout-form"),
};

const productDialog = createProductDialog();
const savedFavorites = loadFavoriteIds();
const savedCart = loadCartItems();

let catalogProducts = [];
let catalogLoaded = false;
let favoriteIds = new Set(savedFavorites.ids);
let cartItems = savedCart.items;

function showFavoritesStorageNotice(message = "") {
    elements.favoritesStorageNotice.textContent = message;
    elements.favoritesStorageNotice.hidden = message === "";
}

function showCartStorageNotice(message = "") {
    elements.cartStorageNotice.textContent = message;
    elements.cartStorageNotice.hidden = message === "";
}

function saveFavorites() {
    const saved = saveFavoriteIds([...favoriteIds]);

    showFavoritesStorageNotice(
        saved
            ? ""
            : "Favorites could not be saved in this browser."
    );
}

function saveCart() {
    const saved = saveCartItems(cartItems);

    showCartStorageNotice(
        saved
            ? ""
            : "Your cart could not be saved in this browser."
    );
}

function updateHeaderCounts() {
    const favoritesTotal = favoriteIds.size;
    const cartTotal = cartItems.reduce(
        (total, item) => total + item.quantity,
        0
    );

    elements.favoritesCount.textContent = String(favoritesTotal);
    elements.favoritesCount.hidden = favoritesTotal === 0;
    elements.favoritesLink.setAttribute(
        "aria-label",
        `Favorites: ${favoritesTotal} bouquets`
    );

    elements.cartCount.textContent = String(cartTotal);
    elements.cartCount.hidden = cartTotal === 0;
    elements.cartLink.setAttribute(
        "aria-label",
        `Shopping cart: ${cartTotal} items`
    );
}

function getCurrentRoute() {
    const path = window.location.pathname.replace(/\/+$/, "") || "/";

    if (path === "/favorites" || path === "/cart") {
        return path;
    }

    return "/";
}

function renderRoute() {
    const route = getCurrentRoute();
    const mainSections = document.querySelectorAll("main > section");

    for (const section of mainSections) {
        if (section.id === "favorites") {
            section.hidden = route !== "/favorites";
        } else if (section.id === "cart") {
            section.hidden = route !== "/cart";
        } else {
            section.hidden = route !== "/";
        }
    }

    if (route === "/favorites") {
        document.title = "Favorites | Our Blooms";
    } else if (route === "/cart") {
        document.title = "Shopping Cart | Our Blooms";
        renderCartPage();
    } else {
        document.title = "Our Blooms";
    }
}

function navigateTo(path) {
    if (window.location.pathname !== path) {
        window.history.pushState({}, "", path);
    }

    renderRoute();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function applyCatalogControls() {
    const visibleProducts = filterAndSortProducts(catalogProducts, {
        query: elements.search.value,
        sort: elements.sort.value,
        availability: elements.availability.value,
    });

    elements.resultsCount.textContent =
        `Showing ${visibleProducts.length} of ${catalogProducts.length} bouquets`;

    if (visibleProducts.length === 0) {
        showEmpty(elements);
        return;
    }

    renderProducts(elements, visibleProducts, favoriteIds);
}

function renderFavorites() {
    const favoriteProducts = catalogProducts.filter((product) =>
        favoriteIds.has(product.id)
    );

    elements.favoritesStatus.hidden = true;

    renderFavoriteProducts(
        elements,
        favoriteProducts,
        favoriteIds
    );
}

function renderCartPage() {
    if (!catalogLoaded) {
        return;
    }

    const knownProductIds = new Set(
        catalogProducts.map((product) => product.id)
    );

    const validCartItems = cartItems.filter((item) =>
        knownProductIds.has(item.productId)
    );

    if (validCartItems.length !== cartItems.length) {
        cartItems = validCartItems;
        saveCart();
        updateHeaderCounts();
    }

    elements.checkoutForm.hidden = cartItems.length === 0;

    renderCart(
        {
            items: elements.cartItems,
            empty: elements.cartEmpty,
            summary: elements.cartSummary,
            quantity: elements.cartQuantity,
            subtotal: elements.cartSubtotal,
            status: elements.cartStatus,
        },
        catalogProducts,
        cartItems
    );
}

function updateProductViews() {
    updateHeaderCounts();
    applyCatalogControls();
    renderFavorites();

    if (getCurrentRoute() === "/cart") {
        renderCartPage();
    }
}

function setCatalogControlsDisabled(disabled) {
    elements.search.disabled = disabled;
    elements.sort.disabled = disabled;
    elements.availability.disabled = disabled;
    elements.reset.disabled = disabled;
}

async function loadCatalog() {
    setCatalogControlsDisabled(true);
    elements.resultsCount.textContent = "";
    showLoading(elements);

    elements.favoritesStatus.hidden = false;
    elements.favoritesStatus.textContent = "Loading favorites...";
    elements.favoritesEmpty.hidden = true;
    elements.favoritesGrid.replaceChildren();

    elements.cartStatus.hidden = false;
    elements.cartStatus.textContent = "Loading your cart...";
    elements.cartEmpty.hidden = true;

    try {
        catalogProducts = await fetchProducts();
        catalogLoaded = true;

        const productIds = new Set(
            catalogProducts.map((product) => product.id)
        );

        const validFavoriteIds = [...favoriteIds].filter((id) =>
            productIds.has(id)
        );

        if (validFavoriteIds.length !== favoriteIds.size) {
            favoriteIds = new Set(validFavoriteIds);
            saveFavorites();
        }

        const validCartItems = cartItems.filter((item) =>
            productIds.has(item.productId)
        );

        if (validCartItems.length !== cartItems.length) {
            cartItems = validCartItems;
            saveCart();
        }

        setCatalogControlsDisabled(false);
        updateProductViews();
        renderRoute();
    } catch {
        catalogLoaded = false;
        showError(
            elements,
            "Could not load bouquets. Please reload the page and try again."
        );

        elements.favoritesStatus.textContent =
            "Could not load bouquets for your favorites. Please reload the page.";

        elements.cartStatus.textContent =
            "Could not load your cart. Please reload the page.";
    }
}

function addProductToCart(productId) {
    const product = catalogProducts.find((item) => item.id === productId);

    if (!product || product.availability === "out-of-stock") {
        return;
    }

    const existingItem = cartItems.find(
        (item) => item.productId === productId
    );

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cartItems.push({ productId, quantity: 1 });
    }

    saveCart();
    updateProductViews();
}

function handleProductGridClick(event) {
    const clickedElement =
        event.target instanceof Element ? event.target : null;

    if (!clickedElement) {
        return;
    }

    const actionElement = clickedElement.closest("[data-product-action]");

    if (!actionElement) {
        return;
    }

    const productId = actionElement.dataset.productId;

    if (actionElement.dataset.productAction === "favorite") {
        if (favoriteIds.has(productId)) {
            favoriteIds.delete(productId);
        } else {
            favoriteIds.add(productId);
        }

        saveFavorites();
        updateProductViews();
        return;
    }

    if (actionElement.dataset.productAction === "add-to-cart") {
        addProductToCart(productId);
        return;
    }

    if (actionElement.dataset.productAction === "details") {
        event.preventDefault();

        const product = catalogProducts.find(
            (item) => item.id === productId
        );

        if (product) {
            productDialog.open(product, actionElement);
        }
    }
}

function handleCartClick(event) {
    const clickedElement =
        event.target instanceof Element ? event.target : null;

    const actionButton = clickedElement?.closest("[data-cart-action]");

    if (!actionButton) {
        return;
    }

    const { cartAction, productId } = actionButton.dataset;
    const item = cartItems.find(
        (cartItem) => cartItem.productId === productId
    );

    if (!item) {
        return;
    }

    if (cartAction === "remove") {
        cartItems = cartItems.filter(
            (cartItem) => cartItem.productId !== productId
        );
    } else if (cartAction === "increase") {
        const product = catalogProducts.find(
            (catalogProduct) => catalogProduct.id === productId
        );

        if (product?.availability !== "out-of-stock") {
            item.quantity += 1;
        }
    } else if (cartAction === "decrease" && item.quantity > 1) {
        item.quantity -= 1;
    }

    saveCart();
    updateProductViews();
}

function handleRouteLinkClick(event) {
    if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
    ) {
        return;
    }

    const link = event.target instanceof Element
        ? event.target.closest("a, button[data-route-path]")
        : null;

    if (!link) {
        return;
    }

    const href = link.getAttribute("href") ?? link.dataset.routePath;

    if (href === "/favorites" || href === "/cart" || href === "/") {
        event.preventDefault();
        navigateTo(href);
        return;
    }

    if (href?.startsWith("#") && getCurrentRoute() !== "/") {
        event.preventDefault();
        navigateTo("/");

        const target = document.querySelector(href);

        if (target) {
            target.scrollIntoView({ behavior: "smooth" });
        }
    }
}

if (!savedFavorites.available) {
    showFavoritesStorageNotice(
        "Favorites could not be read from this browser. Changes may be lost when you reload the page."
    );
}

if (!savedCart.available) {
    showCartStorageNotice(
        "Your saved cart could not be read from this browser."
    );
}

updateHeaderCounts();

elements.search.addEventListener("input", applyCatalogControls);
elements.sort.addEventListener("change", applyCatalogControls);
elements.availability.addEventListener("change", applyCatalogControls);

elements.reset.addEventListener("click", () => {
    elements.search.value = "";
    elements.sort.value = "default";
    elements.availability.value = "all";
    applyCatalogControls();
    elements.search.focus();
});

elements.grid.addEventListener("click", handleProductGridClick);
elements.favoritesGrid.addEventListener("click", handleProductGridClick);
elements.cartItems.addEventListener("click", handleCartClick);

document.addEventListener("click", handleRouteLinkClick);
window.addEventListener("popstate", renderRoute);

initializeForms({
    getOrderData: ({ name, fulfillment, address }) => {
        const items = cartItems
            .map((item) => {
                const product = catalogProducts.find(
                    (catalogProduct) => catalogProduct.id === item.productId
                );

                if (!product) {
                    return null;
                }

                const total =
                    calculateCurrentPrice(product) * item.quantity;

                return {
                    name: product.name,
                    quantity: item.quantity,
                    total: formatPrice(total),
                    numericTotal: total,
                };
            })
            .filter(Boolean);

        const subtotal = items.reduce(
            (sum, item) => sum + item.numericTotal,
            0
        );

        return {
            name,
            fulfillment,
            address,
            items,
            subtotal: formatPrice(subtotal),
        };
    },

    onOrderCompleted: () => {
        cartItems = [];
        saveCart();
        updateProductViews();
        renderRoute();
    },
});

renderRoute();
loadCatalog();