
document.addEventListener('DOMContentLoaded', function() {
    
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    
    document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    }));
    

    loadProducts();
    
    
    loadCart();
    
    
    checkAuth();
    
    
    setupAuthModal();
    
    
    setupCheckoutForm();

 
    document.querySelector('.logout-btn').addEventListener('click', async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('/api/logout', { credentials: 'include' });
            const result = await response.json();
            if (result.success) {
                checkAuth();
                loadCart();
                showNotification('Logged out successfully!');
            }
        } catch (error) {
            console.error('Error during logout:', error);
        }
    });

    
    document.getElementById('contactForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: e.target.querySelector('input[type="text"]').value,
            email: e.target.querySelector('input[type="email"]').value,
            message: e.target.querySelector('textarea').value
        };
        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(data)
            });
            const result = await response.json();
            if (result.success) {
                showNotification('Message sent successfully!');
                e.target.reset();
            } else {
                showNotification('Failed to send message.', 'error');
            }
        } catch (error) {
            console.error('Error sending message:', error);
            showNotification('An error occurred while sending your message.', 'error');
        }
    });
});


async function loadProducts() {
    try {
        const response = await fetch('/api/products', { credentials: 'include' });
        const products = await response.json();
        const productsGrid = document.querySelector('.products-grid');
        productsGrid.innerHTML = products.map(product => `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="product-price">${product.price}</div>
                <button class="add-to-cart" onclick="addToCart(${product.id})">
                    Add to Cart
                </button>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading products:', error);
    }
}


async function addToCart(productId) {
    try {
        const response = await fetch('/api/add_to_cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ product_id: productId })
        });
        const result = await response.json();
        if (result.success) {
            updateCartCount(result.cart_count);
            loadCart();
            showNotification('Product added to cart!');
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
    }
}


function updateCartCount(count) {
    const cartCount = document.querySelector('.cart-count');
    cartCount.textContent = count;
}


async function loadCart() {
    try {
        const response = await fetch('/api/cart', { credentials: 'include' });
        const cartItems = await response.json();
        const cartItemsContainer = document.querySelector('.cart-items');
        const totalPriceElement = document.getElementById('total-price');
        
        if (cartItems.length === 0) {
            cartItemsContainer.innerHTML = '<p>Your cart is empty</p>';
            totalPriceElement.textContent = '0.00';
            updateCartCount(0);
            return;
        }
        
        let total = 0;
        cartItemsContainer.innerHTML = cartItems.map(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            return `
                <div class="cart-item">
                    <div>
                        <h4>${item.name}</h4>
                        <p>${item.price} x ${item.quantity}</p>
                    </div>
                    <div>
                        <button onclick="updateCartItem(${item.id}, ${item.quantity - 1})">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="updateCartItem(${item.id}, ${item.quantity + 1})">+</button>
                        <button onclick="removeFromCart(${item.id})" style="margin-left: 10px; color: red;">Remove</button>
                    </div>
                </div>
            `;
        }).join('');
        
        totalPriceElement.textContent = total.toFixed(2);
        const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        updateCartCount(totalQuantity);
    } catch (error) {
        console.error('Error loading cart:', error);
    }
}


async function updateCartItem(productId, quantity) {
    try {
        const response = await fetch('/api/update_cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ product_id: productId, quantity: quantity })
        });
        const result = await response.json();
        if (result.success) {
            loadCart();
        }
    } catch (error) {
        console.error('Error updating cart:', error);
    }
}


function removeFromCart(productId) {
    updateCartItem(productId, 0);
}

async function checkAuth() {
    try {
        const response = await fetch('/api/user', { credentials: 'include' });
        const user = await response.json();
        const loginBtn = document.querySelector('.login-btn');
        const logoutBtn = document.querySelector('.logout-btn');
        if (user.authenticated === false) {
            loginBtn.style.display = 'block';
            logoutBtn.style.display = 'none';
        } else {
            loginBtn.style.display = 'none';
            logoutBtn.style.display = 'block';
            logoutBtn.innerHTML = `Logout (${user.name})`;
        }
    } catch (error) {
        console.error('Error checking auth:', error);
    }
}

function setupAuthModal() {
    const modal = document.getElementById('login');
    const loginBtn = document.querySelector('.login-btn');
    const closeBtn = document.querySelector('.close');
    const authMessage = document.getElementById('authMessage');

    const loginTab = document.getElementById('login-tab');
    const signupTab = document.getElementById('signup-tab');
    const loginFormContainer = document.getElementById('login-form-container');
    const signupFormContainer = document.getElementById('signup-form-container');

   
    loginTab.addEventListener('click', () => {
        loginTab.classList.add('active');
        signupTab.classList.remove('active');
        loginFormContainer.classList.add('active');
        signupFormContainer.classList.remove('active');
        authMessage.textContent = ''; 
    });

    signupTab.addEventListener('click', () => {
        signupTab.classList.add('active');
        loginTab.classList.remove('active');
        signupFormContainer.classList.add('active');
        loginFormContainer.classList.remove('active');
        authMessage.textContent = ''; 
    });

    
    loginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        modal.style.display = 'block';
    });
    
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });

    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ email: email, password: password })
            });
            const result = await response.json();
            authMessage.textContent = result.message;
            if (result.success) {
                modal.style.display = 'none';
                checkAuth();
                loadCart();
                showNotification('Login successful!');
            }
        } catch (error) {
            console.error('Error during login:', error);
            authMessage.textContent = 'An error occurred. Please try again.';
        }
    });

    
    document.getElementById('signupForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('signup-username').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        
        try {
            const response = await fetch('/api/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ username: username, email: email, password: password })
            });
            const result = await response.json();
            authMessage.textContent = result.message;
            if (result.success) {
                modal.style.display = 'none';
                checkAuth();
                showNotification('Account created and logged in!');
            }
        } catch (error) {
            console.error('Error during signup:', error);
            authMessage.textContent = 'An error occurred. Please try again.';
        }
    });
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 2rem;
        background: ${type === 'success' ? '#28a745' : '#dc3545'};
        color: white;
        border-radius: 5px;
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.remove();
    }, 3000);
}


const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);


function showCheckout() {
    document.getElementById('checkout').style.display = 'block';
    document.getElementById('checkout').scrollIntoView();
    loadOrderSummary();
}

function loadOrderSummary() {
    fetch('/api/cart', { credentials: 'include' })
        .then(response => response.json())
        .then(cartItems => {
            const summaryItems = document.querySelector('.summary-items');
            let subtotal = 0;
            summaryItems.innerHTML = cartItems.map(item => {
                const itemTotal = item.price * item.quantity;
                subtotal += itemTotal;
                return `
                    <div class="summary-item">
                        <span>${item.name} (${item.quantity}x)</span>
                        <span>${itemTotal.toFixed(2)}</span>
                    </div>
                `;
            }).join('');
            
            const shipping = 9.99;
            const tax = subtotal * 0.08;
            const total = subtotal + shipping + tax;
            
            document.getElementById('summary-subtotal').textContent = `${subtotal.toFixed(2)}`;
            document.getElementById('summary-tax').textContent = `${tax.toFixed(2)}`;
            document.getElementById('summary-total').textContent = `${total.toFixed(2)}`;
        });
}

function closeSuccessModal() {
    document.getElementById('success-modal').style.display = 'none';
    document.getElementById('checkout').style.display = 'none';
    loadCart();
}

function setupCheckoutForm() {
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const checkoutData = {
                email: document.getElementById('checkout-email').value,
                firstName: document.getElementById('checkout-first-name').value,
                lastName: document.getElementById('checkout-last-name').value,
                address: document.getElementById('checkout-address').value,
                city: document.getElementById('checkout-city').value,
                state: document.getElementById('checkout-state').value,
                zip: document.getElementById('checkout-zip').value,
                paymentMethod: document.querySelector('input[name="payment"]:checked').value
            };
            try {
                const response = await fetch('/api/checkout', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify(checkoutData)
                });
                const result = await response.json();
                if (result.success) {
                    document.getElementById('success-modal').style.display = 'block';
                    checkoutForm.reset();
                } else {
                    showNotification(result.message, 'error');
                }
            } catch (error) {
                console.error('Error during checkout:', error);
                showNotification('Checkout failed. Please try again.', 'error');
            }
        });
    }
}