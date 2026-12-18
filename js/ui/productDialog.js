import {
    calculateCurrentPrice,
    formatPrice,
} from "../utils/pricing.js";

const availabilityLabels = {
    "in-stock": "In stock",
    limited: "Limited stock",
    "out-of-stock": "Currently unavailable",
};

export function createProductDialog() {
    const dialog = document.getElementById("product-dialog");
    const content = document.getElementById("product-dialog-content");
    const closeButton = document.getElementById("product-dialog-close");

    let lastTrigger = null;

    closeButton.addEventListener("click", () => {
        dialog.close();
    });

    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });

    dialog.addEventListener("close", () => {
        if (lastTrigger?.isConnected) {
            lastTrigger.focus();
        }

        lastTrigger = null;
    });

    function open(product, trigger) {
        lastTrigger = trigger;
        content.replaceChildren();

        const layout = document.createElement("div");
        layout.className = "product-dialog-layout";

        const image = document.createElement("img");
        image.className = "product-dialog-image";
        image.src = product.image;
        image.alt = product.name;

        const details = document.createElement("div");
        details.className = "product-dialog-details";

        const title = document.createElement("h2");
        title.id = "product-dialog-title";
        title.textContent = product.name;

        const price = document.createElement("p");
        price.className = "product-dialog-price";
        price.append(formatPrice(calculateCurrentPrice(product)));

        if (product.discountPercent > 0) {
            const basePrice = document.createElement("span");
            basePrice.textContent = formatPrice(product.basePrice);
            price.append(" ", basePrice);
        }

        const availability = document.createElement("p");
        availability.className = "product-dialog-availability";
        availability.textContent = availabilityLabels[product.availability];

        if (product.availability === "out-of-stock") {
            availability.classList.add("is-unavailable");
        }

        const description = document.createElement("p");
        description.className = "product-dialog-description";
        description.textContent = product.description;

        const compositionHeading = document.createElement("h3");
        compositionHeading.textContent = "Composition";

        const compositionList = document.createElement("ul");

        for (const item of product.composition) {
            const listItem = document.createElement("li");
            listItem.textContent = `${item.quantity} × ${item.flower}`;
            compositionList.append(listItem);
        }

        details.append(
            title,
            price,
            availability,
            description,
            compositionHeading,
            compositionList
        );

        layout.append(image, details);
        content.append(layout);

        dialog.showModal();
    }

    return { open };
}