function getFieldError(field) {
    if (field.disabled || field.closest("[hidden]")) {
        return "";
    }

    const value = field.value.trim();

    if (field.required && !value) {
        return "Please complete this field.";
    }

    if (!value) {
        return "";
    }

    if (field.type === "text" && field.name === "name") {
        if (value.length < 2 || value.length > 60) {
            return "Name must be between 2 and 60 characters.";
        }

        if (!/^[\p{L}\p{M}][\p{L}\p{M}\s'-]*$/u.test(value)) {
            return "Use letters, spaces, hyphens, or apostrophes only.";
        }
    }

    if (field.type === "tel") {
        const digits = value.replace(/\D/g, "");

        if (!/^\+?[\d\s()-]+$/.test(value) || digits.length < 10 || digits.length > 15) {
            return "Enter a phone number containing 10 to 15 digits.";
        }
    }

    if (field.type === "email") {
        if (value.length > 254 || !field.validity.valid) {
            return "Enter a valid email address.";
        }
    }

    if (field.name === "address" && (value.length < 5 || value.length > 200)) {
        return "Address must be between 5 and 200 characters.";
    }

    if (field.name === "description" && (value.length < 10 || value.length > 1000)) {
        return "Description must be between 10 and 1,000 characters.";
    }

    return "";
}

function updateFieldError(field) {
    const errorElement = document.getElementById(`${field.id}-error`);

    if (!errorElement) {
        return "";
    }

    const message = getFieldError(field);
    errorElement.textContent = message;
    errorElement.hidden = message === "";

    if (message) {
        field.setAttribute("aria-invalid", "true");
        field.classList.add("is-invalid");
    } else {
        field.removeAttribute("aria-invalid");
        field.classList.remove("is-invalid");
    }

    return message;
}

function validateForm(form) {
    let firstInvalidField = null;

    for (const field of form.querySelectorAll("input, textarea, select")) {
        if (field.type === "checkbox") {
            continue;
        }

        if (updateFieldError(field) && !firstInvalidField) {
            firstInvalidField = field;
        }
    }

    if (firstInvalidField) {
        firstInvalidField.focus();
        return false;
    }

    return true;
}

function makeOrderReference() {
    return `OB-${Date.now().toString(36).toUpperCase()}`;
}

function showOrderConfirmation(container, form, order) {
    const heading = document.createElement("h3");
    heading.textContent = "Your order is confirmed";

    const reference = document.createElement("p");
    reference.textContent = `Order reference: ${makeOrderReference()}`;

    const recipient = document.createElement("p");
    recipient.textContent = `Recipient: ${order.name}`;

    const fulfillment = document.createElement("p");
    fulfillment.textContent =
        order.fulfillment === "delivery"
            ? `Delivery address: ${order.address}`
            : "Pickup selected.";

    const lines = document.createElement("ul");

    for (const item of order.items) {
        const line = document.createElement("li");
        line.textContent = `${item.name} × ${item.quantity} — ${item.total}`;
        lines.append(line);
    }

    const subtotal = document.createElement("p");
    subtotal.textContent = `Order total: ${order.subtotal}`;

    const payment = document.createElement("p");
    payment.textContent = "Payment is due upon receipt.";

    container.replaceChildren(
        heading,
        reference,
        recipient,
        fulfillment,
        lines,
        subtotal,
        payment
    );
    container.hidden = false;
    form.reset();
}

export function initializeForms({ getOrderData, onOrderCompleted }) {
    const checkoutForm = document.getElementById("checkout-form");
    const addressField = document.getElementById("delivery-address-field");
    const addressInput = document.getElementById("delivery-address");
    const fulfillmentSelect = document.getElementById("fulfillment-method");
    const orderStatus = document.getElementById("order-status");
    const orderConfirmation = document.getElementById("order-confirmation");

    const contactForm = document.getElementById("contact-form");
    const contactStatus = document.getElementById("contact-status");

    function updateAddressVisibility() {
        const needsAddress = fulfillmentSelect.value === "delivery";

        addressField.hidden = !needsAddress;
        addressInput.disabled = !needsAddress;
        addressInput.required = needsAddress;

        if (!needsAddress) {
            addressInput.value = "";
            updateFieldError(addressInput);
        }
    }

    fulfillmentSelect.addEventListener("change", updateAddressVisibility);
    updateAddressVisibility();

    for (const form of [checkoutForm, contactForm]) {
        form.addEventListener("input", (event) => {
            const field = event.target;

            if (!(field instanceof HTMLInputElement ||
                  field instanceof HTMLTextAreaElement ||
                  field instanceof HTMLSelectElement)) {
                return;
            }

            if (field.type === "tel") {
                field.value = field.value.replace(/[^\d+()\s-]/g, "");
            }

            if (field.getAttribute("aria-invalid") === "true") {
                updateFieldError(field);
            }
        });

        form.addEventListener("blur", (event) => {
            const field = event.target;

            if (field instanceof HTMLInputElement ||
                field instanceof HTMLTextAreaElement) {
                field.value = field.value.trim();

                if (field.getAttribute("aria-invalid") === "true") {
                    updateFieldError(field);
                }
            }
        }, true);

        form.addEventListener("reset", () => {
            window.setTimeout(() => {
                for (const field of form.querySelectorAll("input, textarea, select")) {
                    updateFieldError(field);
                }

                if (form === checkoutForm) {
                    updateAddressVisibility();
                }
            });
        });
    }

    checkoutForm.addEventListener("submit", (event) => {
        event.preventDefault();
        orderStatus.textContent = "";

        if (!validateForm(checkoutForm)) {
            return;
        }

        const order = getOrderData({
            name: document.getElementById("order-name").value.trim(),
            fulfillment: fulfillmentSelect.value,
            address: addressInput.value.trim(),
        });

        if (!order || order.items.length === 0) {
            orderStatus.textContent =
                "Your cart is empty. Add a bouquet before placing an order.";
            return;
        }

        showOrderConfirmation(orderConfirmation, checkoutForm, order);
        onOrderCompleted();
    });

    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();
        contactStatus.textContent = "";

        if (!validateForm(contactForm)) {
            return;
        }

        const name = document.getElementById("contact-name").value.trim();
        contactStatus.textContent =
            `Thank you for your request, ${name}. We will contact with you in 1-2 days`;

        // contactForm.reset();
    });
}