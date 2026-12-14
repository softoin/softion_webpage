import { api } from "./api.js";
import { renderHeader, renderFooter } from "./components.js";

renderHeader();
renderFooter();

const productGrid = document.querySelector("[data-products]");
const modal = document.querySelector("[data-auth-modal]");
const form = document.querySelector("[data-auth-form]");
const nameField = document.querySelector("[data-name-field]");
const nameInput = document.querySelector("[data-name]");
const emailInput = document.querySelector("[data-email]");
const passwordInput = document.querySelector("[data-password]");
const message = document.querySelector("[data-form-message]");
let authMode = "login";

function formatPrice(price) {
    return `₹${new Intl.NumberFormat("en-IN").format(price)}`;
}

async function loadProducts() {
    try {
        const data = await api.getProducts();
        productGrid.innerHTML = data.products.map((product) => `
            <article class="product-card">
                <div class="product-image windows-wallpaper">
                    ${product.badge ? `<span class="badge">${product.badge}</span>` : ""}
                    <div class="device-product ${product.image === "tablet" ? "tablet" : ""}" aria-hidden="true"></div>
                </div>
                <div class="product-info">
                    <span class="product-category">${product.category}</span>
                    <h3>${product.name}</h3>
                    <p>${product.description}</p>
                    <div class="product-footer">
                        <span class="price">${formatPrice(product.price)}</span>
                        <button class="button" type="button" data-buy="${product.id}">Buy</button>
                    </div>
                </div>
            </article>
        `).join("");
    } catch (error) {
        productGrid.innerHTML = `<p>${error.message}</p>`;
    }
}

function setAuthMode(mode) {
    authMode = mode;
    document.querySelectorAll("[data-auth-tab]").forEach((tab) => {
        tab.classList.toggle("active", tab.dataset.authTab === mode);
    });
    nameField.hidden = mode === "login";
    message.textContent = "";
}

document.addEventListener("click", (event) => {
    if (event.target.closest("[data-open-auth]")) {
        modal.showModal();
        setAuthMode("login");
    }

    if (event.target.closest("[data-close-modal]")) {
        modal.close();
    }

    if (event.target.closest("[data-auth-tab]")) {
        setAuthMode(event.target.closest("[data-auth-tab]").dataset.authTab);
    }

    if (event.target.closest("[data-buy]")) {
        modal.showModal();
    }
});

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.textContent = "Please wait...";

    try {
        const payload = {
            email: emailInput.value,
            password: passwordInput.value,
        };
        if (authMode === "register") {
            payload.name = nameInput.value;
        }

        const result = authMode === "register"
            ? await api.register(payload)
            : await api.login(payload);

        localStorage.setItem("softoin_token", result.token);
        document.querySelector("[data-open-auth]").textContent = result.name;
        message.textContent = "You are signed in.";
        setTimeout(() => modal.close(), 700);
    } catch (error) {
        message.textContent = error.message;
    }
});

loadProducts();
