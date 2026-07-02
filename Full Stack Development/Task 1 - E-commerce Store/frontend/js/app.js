const API_URL = 'http://localhost:3000/api';

// Utility: Check if user is logged in
function isLoggedIn() {
    return !!localStorage.getItem('token');
}

// Utility: Setup Navigation based on auth state
function setupNav() {
    const authLinks = document.getElementById('auth-links');
    if (!authLinks) return;

    if (isLoggedIn()) {
        const username = JSON.parse(localStorage.getItem('user')).username;
        authLinks.innerHTML = `
            <a href="#">Hello, ${username}</a>
            <a href="#" id="logout-btn">Logout</a>
        `;
        document.getElementById('logout-btn').addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        });
    } else {
        authLinks.innerHTML = `
            <a href="login.html">Login</a>
            <a href="register.html">Register</a>
        `;
    }
}

// Utility: Load Products on Home Page
async function loadProducts() {
    const productsGrid = document.getElementById('products-grid');
    if (!productsGrid) return;

    try {
        const response = await fetch(`${API_URL}/products`);
        const products = await response.json();
        
        productsGrid.innerHTML = products.map(product => `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}" class="product-image">
                <div class="product-info">
                    <h3 class="product-title">${product.name}</h3>
                    <div class="product-price">$${product.price.toFixed(2)}</div>
                    <a href="product.html?id=${product.id}" class="btn">View Details</a>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading products:', error);
        productsGrid.innerHTML = '<p>Error loading products.</p>';
    }
}

// Utility: Load Single Product Details
async function loadProductDetails() {
    const productDetails = document.getElementById('product-details-container');
    if (!productDetails) return;

    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');

    if (!id) {
        productDetails.innerHTML = '<p>Product not found.</p>';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/products/${id}`);
        const product = await response.json();

        if (response.ok) {
            productDetails.innerHTML = `
                <img src="${product.image}" alt="${product.name}">
                <div>
                    <h2>${product.name}</h2>
                    <div class="price">$${product.price.toFixed(2)}</div>
                    <p>${product.description}</p>
                    <button class="btn" onclick="addToCart(${product.id}, '${product.name}', ${product.price})">Add to Cart</button>
                </div>
            `;
        } else {
            productDetails.innerHTML = '<p>Product not found.</p>';
        }
    } catch (error) {
        console.error('Error loading product:', error);
    }
}

// Cart Functionality
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function addToCart(id, name, price) {
    const existingItem = cart.find(item => item.id === id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ id, name, price, quantity: 1 });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    alert(`${name} added to cart!`);
    updateCartCount();
}

function updateCartCount() {
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        const total = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = `(${total})`;
    }
}

function loadCart() {
    const cartContainer = document.getElementById('cart-container');
    const cartTotalEl = document.getElementById('cart-total');
    if (!cartContainer) return;

    if (cart.length === 0) {
        cartContainer.innerHTML = '<p>Your cart is empty.</p>';
        cartTotalEl.style.display = 'none';
        document.getElementById('checkout-btn').style.display = 'none';
        return;
    }

    let total = 0;
    cartContainer.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        return `
            <div class="cart-item">
                <div>
                    <h3>${item.name}</h3>
                    <p>$${item.price.toFixed(2)} x ${item.quantity}</p>
                </div>
                <div>$${itemTotal.toFixed(2)}</div>
                <button class="btn" onclick="removeFromCart(${item.id})" style="background: var(--danger-color); padding: 0.5rem 1rem;">Remove</button>
            </div>
        `;
    }).join('');

    cartTotalEl.textContent = `Total: $${total.toFixed(2)}`;
    cartTotalEl.style.display = 'block';
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    localStorage.setItem('cart', JSON.stringify(cart));
    loadCart();
    updateCartCount();
}

async function processCheckout() {
    if (!isLoggedIn()) {
        alert('Please login to checkout.');
        window.location.href = 'login.html';
        return;
    }

    if (cart.length === 0) return;

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const token = localStorage.getItem('token');

    try {
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ total })
        });

        if (response.ok) {
            alert('Order placed successfully!');
            cart = [];
            localStorage.removeItem('cart');
            window.location.href = 'index.html';
        } else {
            const data = await response.json();
            alert(`Error: ${data.error}`);
        }
    } catch (error) {
        console.error('Checkout error:', error);
        alert('An error occurred during checkout.');
    }
}

// Authentication Forms
function setupAuthForms() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = loginForm.username.value;
            const password = loginForm.password.value;
            
            try {
                const response = await fetch(`${API_URL}/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });
                const data = await response.json();
                
                if (response.ok && data.auth) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user', JSON.stringify(data.user));
                    window.location.href = 'index.html';
                } else {
                    alert(data.error || 'Login failed');
                }
            } catch (error) {
                console.error(error);
                alert('An error occurred.');
            }
        });
    }

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = registerForm.username.value;
            const password = registerForm.password.value;
            
            try {
                const response = await fetch(`${API_URL}/auth/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });
                const data = await response.json();
                
                if (response.ok && data.auth) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user', JSON.stringify(data.user));
                    window.location.href = 'index.html';
                } else {
                    alert(data.error || 'Registration failed');
                }
            } catch (error) {
                console.error(error);
                alert('An error occurred.');
            }
        });
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupNav();
    updateCartCount();
    loadProducts();
    loadProductDetails();
    loadCart();
    setupAuthForms();

    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', processCheckout);
    }
});
