/* =========================================================
   ShopEase - Central Storefront, Cart & Wishlist Engine
   ========================================================= */

const STORE_KEYS = {
    CART: "shopease_cart_v1",
    WISHLIST: "shopease_wishlist_v1"
};

const PRODUCTS = [
    {
        id: "prod-1",
        name: "Stylish Sneakers",
        category: "fashion",
        price: 999,
        originalPrice: 1699,
        discount: 40,
        rating: 4.5,
        isDeal: true,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"
    },
    {
        id: "prod-2",
        name: "Wireless Headphones",
        category: "electronics",
        price: 1499,
        originalPrice: 2299,
        discount: 35,
        rating: 4.7,
        isDeal: true,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600"
    },
    {
        id: "prod-3",
        name: "Elegant Handbag",
        category: "fashion",
        price: 799,
        originalPrice: 1149,
        discount: 30,
        rating: 4.2,
        isDeal: true,
        image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600"
    },
    {
        id: "prod-4",
        name: "Fashion Footwear",
        category: "footwear",
        price: 1199,
        originalPrice: 1599,
        discount: 25,
        rating: 4.6,
        isDeal: true,
        image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600"
    },
    {
        id: "prod-5",
        name: "Beauty Essentials Kit",
        category: "beauty",
        price: 499,
        originalPrice: 999,
        discount: 50,
        rating: 4.8,
        isDeal: true,
        image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600"
    },
    {
        id: "prod-6",
        name: "Classic Wrist Watch",
        category: "electronics",
        price: 1999,
        originalPrice: 2499,
        discount: 20,
        rating: 4.3,
        isDeal: true,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"
    },
    {
        id: "prod-7",
        name: "Minimalist Backpack",
        category: "fashion",
        price: 1299,
        originalPrice: 1799,
        discount: 28,
        rating: 4.6,
        isDeal: false,
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600"
    },
    {
        id: "prod-8",
        name: "Smart Fitness Band",
        category: "electronics",
        price: 1799,
        originalPrice: 2499,
        discount: 28,
        rating: 4.4,
        isDeal: false,
        image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600"
    }
];

function safeRead(key) {
    try {
        const raw = localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        localStorage.removeItem(key);
        return [];
    }
}

function getCart() {
    return safeRead(STORE_KEYS.CART);
}

function saveCart(cart) {
    localStorage.setItem(STORE_KEYS.CART, JSON.stringify(cart));
    updateHeaderBadges();
}

function getWishlist() {
    return safeRead(STORE_KEYS.WISHLIST);
}

function saveWishlist(wishlist) {
    localStorage.setItem(STORE_KEYS.WISHLIST, JSON.stringify(wishlist));
    updateHeaderBadges();
}

function formatPrice(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
}

function showToast(message) {
    let toast = document.getElementById("globalToast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "globalToast";
        toast.className = "toast";
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function addToCart(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const cart = getCart();
    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    saveCart(cart);
    showToast(`Added "${product.name}" to cart`);
}

function toggleWishlist(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return false;

    let wishlist = getWishlist();
    const exists = wishlist.some(item => item.id === productId);
    if (exists) {
        wishlist = wishlist.filter(item => item.id !== productId);
        showToast(`Removed "${product.name}" from wishlist`);
    } else {
        wishlist.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            category: product.category
        });
        showToast(`Saved "${product.name}" to wishlist ♥`);
    }
    saveWishlist(wishlist);
    return !exists;
}

function updateHeaderBadges() {
    const cartCount = getCart().reduce((sum, item) => sum + item.quantity, 0);
    const wishCount = getWishlist().length;

    document.querySelectorAll(".cart-count").forEach(el => {
        el.textContent = cartCount;
    });
    document.querySelectorAll(".wishlist-count").forEach(el => {
        el.textContent = wishCount;
    });
}

function renderProductCards(container, productList) {
    if (!container) return;
    container.innerHTML = "";
    const wishlistIds = new Set(getWishlist().map(item => item.id));

    productList.forEach(product => {
        const isSaved = wishlistIds.has(product.id);
        const card = document.createElement("div");
        card.className = "product-card";
        card.innerHTML = `
            <div class="product-image">
                ${product.discount ? `<span class="discount-badge">${product.discount}% OFF</span>` : ""}
                <button type="button" class="wish-icon-btn ${isSaved ? "saved" : ""}" aria-label="Save to wishlist" title="Save to Wishlist">
                    ${isSaved ? "♥" : "♡"}
                </button>
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3>${product.name}</h3>
                <p class="rating">★★★★★ <span>(${product.rating})</span></p>
                <div class="price-row">
                    <strong>${formatPrice(product.price)}</strong>
                    ${product.originalPrice ? `<del>${formatPrice(product.originalPrice)}</del>` : ""}
                </div>
                <div class="card-actions">
                    <button type="button" class="add-cart-btn">Add to Cart</button>
                </div>
            </div>
        `;

        card.querySelector(".add-cart-btn").addEventListener("click", () => addToCart(product.id));
        const wishBtn = card.querySelector(".wish-icon-btn");
        wishBtn.addEventListener("click", () => {
            const saved = toggleWishlist(product.id);
            wishBtn.classList.toggle("saved", saved);
            wishBtn.textContent = saved ? "♥" : "♡";
        });

        container.appendChild(card);
    });
}

// Global Header Search Redirect
document.addEventListener("DOMContentLoaded", () => {
    updateHeaderBadges();
    const searchForm = document.getElementById("globalSearchForm");
    if (searchForm) {
        searchForm.addEventListener("submit", e => {
            e.preventDefault();
            const q = document.getElementById("globalSearchInput").value.trim();
            window.location.href = `products.html${q ? "?q=" + encodeURIComponent(q) : ""}`;
        });
    }
});

window.addEventListener("storage", updateHeaderBadges);

// ===================================
// DARK AND LIGHT MODE
// ===================================

document.addEventListener("DOMContentLoaded", function () {

    const themeToggle = document.getElementById("themeToggle");

    // Load saved theme
    const savedTheme = localStorage.getItem("shopEaseTheme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
    }

    updateThemeButton();

    // Toggle theme
    themeToggle.addEventListener("click", function () {

        document.body.classList.toggle("dark-mode");

        const currentTheme = document.body.classList.contains("dark-mode")
            ? "dark"
            : "light";

        localStorage.setItem("shopEaseTheme", currentTheme);

        updateThemeButton();
    });

    function updateThemeButton() {

        if (document.body.classList.contains("dark-mode")) {
            themeToggle.innerHTML = "☀️ Light Mode";
        } else {
            themeToggle.innerHTML = "🌙 Dark Mode";
        }
    }

});


// ===================================
// GLOBAL PRODUCT SEARCH
// ===================================

document.addEventListener("DOMContentLoaded", function () {

    const searchForm = document.getElementById("globalSearchForm");
    const searchInput = document.getElementById("globalSearchInput");

    if (searchForm && searchInput) {

        searchForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const searchValue = searchInput.value.trim();

            if (searchValue === "") {
                alert("Please enter a product name!");
                return;
            }

            window.location.href =
                "products.html?search=" +
                encodeURIComponent(searchValue);
        });
    }

});


// ===================================
// BACK TO TOP BUTTON
// ===================================

const backToTop = document.createElement("button");

backToTop.innerHTML = "↑";
backToTop.id = "backToTop";

backToTop.style.cssText = `
    position: fixed;
    bottom: 25px;
    right: 25px;
    width: 45px;
    height: 45px;
    border: none;
    border-radius: 50%;
    background: #ff6b35;
    color: white;
    font-size: 24px;
    cursor: pointer;
    display: none;
    z-index: 999;
`;

document.body.appendChild(backToTop);

window.addEventListener("scroll", function () {
    backToTop.style.display =
        window.scrollY > 300 ? "block" : "none";
});

backToTop.addEventListener("click", function () {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});


// ===================================
// WELCOME MESSAGE
// ===================================

console.log("Welcome to ShopEase!");
console.log("Happy Shopping!");
