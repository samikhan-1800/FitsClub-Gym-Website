// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// DOM Elements
const userAvatar = document.getElementById('userAvatar');
const userName = document.getElementById('userName');
const membershipType = document.getElementById('membershipType');
const enrolledCount = document.getElementById('enrolledCount');
const cartCount = document.getElementById('cartCount');
const enrolledPrograms = document.getElementById('enrolledPrograms');
const cartItems = document.getElementById('cartItems');
const recentOrders = document.getElementById('recentOrders');
const availablePrograms = document.getElementById('availablePrograms');
const shopProducts = document.getElementById('shopProducts');
const placeOrderBtn = document.getElementById('placeOrderBtn');

// Loading Elements
const programsLoading = document.getElementById('programsLoading');
const cartLoading = document.getElementById('cartLoading');
const ordersLoading = document.getElementById('ordersLoading');
const availableProgramsLoading = document.getElementById('availableProgramsLoading');
const productsLoading = document.getElementById('productsLoading');

// Search Functionality
const searchInput = document.getElementById('searchInput');
const searchForm = document.getElementById('searchForm');

let allPrograms = [];
let allProducts = [];

// At the top of dashboard.js, after all DOM elements exist:
const orderDetailsModal = document.getElementById('orderDetailsModal');
const closeOrderDetailsModal = document.getElementById('closeOrderDetailsModal');
const orderDetailsForm = document.getElementById('orderDetailsForm');

placeOrderBtn.addEventListener('click', function() {
    orderDetailsModal.style.display = 'block';
});

closeOrderDetailsModal.addEventListener('click', function() {
    orderDetailsModal.style.display = 'none';
});

window.addEventListener('click', function(event) {
    if (event.target === orderDetailsModal) {
        orderDetailsModal.style.display = 'none';
    }
});

orderDetailsForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    const address = document.getElementById('orderAddress').value.trim();
    const payment = document.getElementById('orderPayment').value;

    if (!address || !payment) {
        alert('Please fill in all details.');
        return;
    }

    try {
        await fetchWithAuth(`${API_BASE_URL}/shop/orders`, {
            method: 'POST',
            body: JSON.stringify({ address, payment })
        });

        orderDetailsModal.style.display = 'none';
        await loadCart();
        await loadOrders();
        alert('Order placed successfully!');
    } catch (err) {
        alert('Error placing order: ' + err.message);
    }
});

// Utility Functions
const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'PKR'
    }).format(price);
};

const showError = (message) => {
    alert(message);
};

function updateCartCounters(count) {
    cartCount.textContent = count;
    const headerCartCount = document.getElementById('headerCartCount');
    if (headerCartCount) headerCartCount.textContent = count;
}

// API Functions
const fetchWithAuth = async (url, options = {}) => {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'join.html';
        return;
    }

    try {
        const response = await fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                ...options.headers
            }
        });

        if (response.status === 401) {
            localStorage.removeItem('token');
            window.location.href = 'join.html';
            return;
        }

        const data = await response.json();
        if (!data.success) {
            throw new Error(data.message || 'Request failed');
        }

        return data;
    } catch (err) {
        console.error('API Error:', err);
        throw err;
    }
};

// Profile Functions
const loadProfile = async () => {
    try {
        const data = await fetchWithAuth(`${API_BASE_URL}/profile`);
        if (!data || !data.user) {
            throw new Error('Invalid profile data received');
        }
        const { user } = data;

        userName.textContent = user.fullName;
        membershipType.textContent = user.membershipType;
        if (user.avatar) {
            if (user.avatar.startsWith('/') || user.avatar.startsWith('http')) {
                userAvatar.src = `${API_BASE_URL}${user.avatar}`;
            } else {
                userAvatar.src = user.avatar;
            }
        } else {
            userAvatar.src = 'assets/images/logo.png';
        }
    } catch (err) {
        console.error('Profile Error:', err);
        showError('Error loading profile: ' + err.message);
    }
};

// Program Functions
const loadEnrolledPrograms = async () => {
    try {
        const data = await fetchWithAuth(`${API_BASE_URL}/programs/enrolled`);
        const { programs } = data;

        enrolledCount.textContent = programs.length;
        enrolledPrograms.innerHTML = programs.map(program => {
            let endDate = program.endDate ? new Date(program.endDate) : null;
            if (!endDate || isNaN(endDate)) {
                // If endDate is missing or invalid, assume 30 days from enrolledDate
                const enrolledDate = new Date(program.enrolledDate);
                endDate = new Date(enrolledDate.getTime() + 30 * 24 * 60 * 60 * 1000);
            }
            const today = new Date();
            const remainingDays = Math.max(0, Math.ceil((endDate - today) / (1000 * 60 * 60 * 24)));
            const isExpired = remainingDays <= 0;
            const timeDisplay = isExpired ? 'Expired' : `${remainingDays} days remaining`;
            
            return `
                <div class="program-card">
                    <img src="${program.image || 'assets/images/program-default.jpg'}" alt="${program.name}" class="program-image">
                    <div class="program-content">
                        <h3 class="program-title">${program.name}</h3>
                        <p class="program-description">${program.description}</p>
                        <div class="program-details">
                            <span class="program-price">${formatPrice(program.price)}</span>
                            <span class="program-time ${isExpired ? 'expired' : ''}">${timeDisplay}</span>
                        </div>
                        <p class="program-date">Enrolled: ${formatDate(program.enrolledDate)}</p>
                    </div>
                </div>
            `;
        }).join('');

        programsLoading.style.display = 'none';
    } catch (err) {
        showError('Error loading enrolled programs: ' + err.message);
    }
};

const loadAvailablePrograms = async () => {
    try {
        const data = await fetchWithAuth(`${API_BASE_URL}/programs`);
        allPrograms = data.programs;
        renderPrograms(allPrograms);
        availableProgramsLoading.style.display = 'none';
    } catch (err) {
        showError('Error loading available programs: ' + err.message);
    }
};

const renderPrograms = (programs) => {
    availablePrograms.innerHTML = programs.map(program => {
        return `
            <div class="program-card">
                <img src="${program.image || 'assets/images/program-default.jpg'}" alt="${program.name}" class="program-image">
                <div class="program-content">
                    <h3 class="program-title">${program.name}</h3>
                    <p class="program-description">${program.description}</p>
                    <div class="program-details">
                        <span class="program-price">${formatPrice(program.price)}</span>
                    </div>
                    <button class="btn" onclick="enrollInProgram(${program.id})">
                        <i class="ri-user-add-line"></i>
                        Enroll Now
                    </button>
                </div>
            </div>
        `;
    }).join('');
};

const enrollInProgram = async (programId) => {
    try {
        await fetchWithAuth(`${API_BASE_URL}/programs/enroll/${programId}`, {
            method: 'POST'
        });

        await loadEnrolledPrograms();
        await loadAvailablePrograms();
    } catch (err) {
        showError('Error enrolling in program: ' + err.message);
    }
};

// Cart Functions
const loadCart = async () => {
    try {
        const data = await fetchWithAuth(`${API_BASE_URL}/shop/cart`);
        if (!data || !data.cart) {
            throw new Error('Invalid cart data received');
        }
        const { cart } = data;

        updateCartCounters(cart.length);
        // Show only first 3 items in dashboard
        const previewCart = cart.slice(0, 3);
        cartItems.innerHTML = previewCart.map(item => {
            const originalPrice = item.price;
            const discount = originalPrice * 0.02;
            const discountedPrice = originalPrice - discount;

            return `
                <div class="cart-item">
                    <img src="${item.image || 'assets/images/product-default.jpg'}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-details">
                        <h4 class="cart-item-title">${item.name}</h4>
                        <p class="cart-item-price">
                            <del>${formatPrice(originalPrice)}</del><br>
                            <strong>${formatPrice(discountedPrice)}</strong>
                            <span class="discount-label">2% Summer Discount</span>
                        </p>
                    </div>
                    <div class="cart-item-quantity">
                        <button class="btn btn-outline" onclick="updateCartItem(${item.productId}, ${item.quantity - 1})">-</button>
                        <span>${item.quantity}</span>
                        <button class="btn btn-outline" onclick="updateCartItem(${item.productId}, ${item.quantity + 1})">+</button>
                    </div>
                    <button class="btn btn-outline" onclick="removeFromCart(${item.productId})">
                        <i class="ri-delete-bin-line"></i>
                    </button>
                </div>
            `;
        }).join('');
        
        // Show/hide 'View All' link
        const viewAllLink = document.getElementById('viewAllCart');
        if (viewAllLink) {
            viewAllLink.style.display = cart.length > 3 ? 'block' : 'none';
        }

        cartLoading.style.display = 'none';
        // Store full cart for modal
        window._fullCart = cart;
    } catch (err) {
        console.error('Load cart error:', err);
        showError('Error loading cart: ' + err.message);
        cartLoading.style.display = 'none';
    }
};


const updateCartItem = async (productId, quantity) => {
    if (quantity < 1) {
        await removeFromCart(productId);
        return;
    }

    try {
        await fetchWithAuth(`${API_BASE_URL}/shop/cart/add`, {
            method: 'POST',
            body: JSON.stringify({ productId, quantity })
        });

        await loadCart();
    } catch (err) {
        console.error('Update cart error:', err);
        showError('Error updating cart: ' + err.message);
    }
};

const removeFromCart = async (productId) => {
    try {
        await fetchWithAuth(`${API_BASE_URL}/shop/cart/remove/${productId}`, {
            method: 'DELETE'
        });

        await loadCart();
    } catch (err) {
        console.error('Remove from cart error:', err);
        showError('Error removing from cart: ' + err.message);
    }
};

// Order Functions
const loadOrders = async () => {
    try {
        const data = await fetchWithAuth(`${API_BASE_URL}/shop/orders`);
        const { orders } = data;

        recentOrders.innerHTML = orders.map(order => `
            <div class="order-item">
                <div class="order-header">
                    <span class="order-date">${formatDate(order.orderDate)}</span>
                    <span class="order-total">${formatPrice(order.total)}</span>
                </div>
                <div class="order-status ${order.status?.toLowerCase() || 'pending'}">
                    ${order.status || 'Pending'}
                </div>
                <p>Items: ${order.itemCount}</p>
            </div>
        `).join('');

        ordersLoading.style.display = 'none';
    } catch (err) {
        showError('Error loading orders: ' + err.message);
    }
};

const placeOrder = async () => {
    try {
        await fetchWithAuth(`${API_BASE_URL}/shop/orders`, {
            method: 'POST'
        });

        await loadCart();
        await loadOrders();
    } catch (err) {
        showError('Error placing order: ' + err.message);
    }
};

// Shop Functions
const loadProducts = async () => {
    try {
        const data = await fetchWithAuth(`${API_BASE_URL}/shop/products`);
        allProducts = data.products;
        renderProducts(allProducts);
        productsLoading.style.display = 'none';
    } catch (err) {
        showError('Error loading products: ' + err.message);
    }
};

const renderProducts = (products) => {
    shopProducts.innerHTML = products.map(product => {
        const originalPrice = product.price;
        const discount = originalPrice * 0.02; // 2% discount
        const discountedPrice = originalPrice - discount;

        return `
            <div class="product-card">
                <img src="${product.image || 'assets/images/product-default.jpg'}" alt="${product.name}" class="product-image">
                <div class="product-content">
                    <h3 class="product-title">${product.name}</h3>
                    <p class="product-price">
                        <del>${formatPrice(originalPrice)}</del><br>
                        <strong>${formatPrice(discountedPrice)}</strong>
                        <span class="discount-label">2% Summer Discount Applied</span>
                    </p>
                    <button class="btn" onclick="addToCart(${product.id})">
                        <i class="ri-shopping-cart-line"></i>
                        Add to Cart
                    </button>
                </div>
            </div>
        `;
    }).join('');
};


const addToCart = async (productId) => {
    try {
        await fetchWithAuth(`${API_BASE_URL}/shop/cart/add`, {
            method: 'POST',
            body: JSON.stringify({ productId, quantity: 1 })
        });

        await loadCart();
    } catch (err) {
        console.error('Add to cart error:', err);
        showError('Error adding to cart: ' + err.message);
    }
};

// Event Listeners
placeOrderBtn.addEventListener('click', function() {
    orderDetailsModal.style.display = 'block';
});

// Initialize
const initialize = async () => {
    await loadProfile();
    await loadEnrolledPrograms();
    await loadAvailablePrograms();
    await loadCart();
    await loadOrders();
    await loadProducts();
};

// Check authentication and initialize
if (!localStorage.getItem('token')) {
    window.location.href = 'join.html';
} else {
    initialize();
}

document.getElementById('logoutBtn').addEventListener('click', function() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('token');
    window.location.href = 'join.html';
  }
});

// Scroll to cart section when cart icon is clicked
const cartIcon = document.querySelector('.cart-icon-container');
if (cartIcon) {
    cartIcon.addEventListener('click', function() {
        const cartSection = document.getElementById('shoppingCartSection');
        if (cartSection) {
            cartSection.scrollIntoView({ behavior: 'smooth' });
        }
    });
}

// Modal logic for full cart
const cartModal = document.getElementById('cartModal');
const modalCartItems = document.getElementById('modalCartItems');
const viewAllCart = document.getElementById('viewAllCart');
const closeCartModal = document.getElementById('closeCartModal');

if (viewAllCart && cartModal && modalCartItems && closeCartModal) {
    viewAllCart.addEventListener('click', function(e) {
        e.preventDefault();
        // Render all cart items in modal
        const cart = window._fullCart || [];
        if (cart.length === 0) {
            modalCartItems.innerHTML = '<p>Your cart is empty.</p>';
        } else {
            modalCartItems.innerHTML = cart.map(item => `
                <div class=\"cart-item\">
                    <img src=\"${item.image || 'assets/images/product-default.jpg'}\" alt=\"${item.name}\" class=\"cart-item-image\">
                    <div class=\"cart-item-details\">
                        <h4 class=\"cart-item-title\">${item.name}</h4>
                        <p class=\"cart-item-price\">${formatPrice(item.price)}</p>
                    </div>
                    <div class=\"cart-item-quantity\">
                        <button class=\"btn btn-outline\" onclick=\"updateCartItem(${item.productId}, ${item.quantity - 1})\">-</button>
                        <span>${item.quantity}</span>
                        <button class=\"btn btn-outline\" onclick=\"updateCartItem(${item.productId}, ${item.quantity + 1})\">+</button>
                    </div>
                    <button class=\"btn btn-outline\" onclick=\"removeFromCart(${item.productId})\">
                        <i class=\"ri-delete-bin-line\"></i>
                    </button>
                </div>
            `).join('');
        }
        cartModal.style.display = 'block';
    });
    closeCartModal.addEventListener('click', function() {
        cartModal.style.display = 'none';
    });
    window.addEventListener('click', function(event) {
        if (event.target === cartModal) {
            cartModal.style.display = 'none';
        }
    });
}

// Profile Dropdown Logic (robust, works with modals)
const profileDropdown = document.querySelector('.profile-dropdown');
const dropdownMenu = document.getElementById('profileDropdownMenu');

if (profileDropdown && dropdownMenu) {
    profileDropdown.addEventListener('click', function(e) {
        e.stopPropagation();
        dropdownMenu.classList.toggle('show');
    });

    // Hide dropdown when clicking outside, but not when clicking inside modal or dropdown
    document.addEventListener('click', function(e) {
        if (!dropdownMenu.contains(e.target) && !profileDropdown.contains(e.target)) {
            dropdownMenu.classList.remove('show');
        }
    });
}

// Profile Picture Upload Logic
const profilePicModal = document.getElementById('profilePicModal');
const closeProfilePicModal = document.getElementById('closeProfilePicModal');
const changeProfilePicBtn = document.getElementById('changeProfilePicBtn');
const profilePicInput = document.getElementById('profilePicInput');
const selectPicBtn = document.getElementById('selectPicBtn');
const profilePicForm = document.getElementById('profilePicForm');
const currentProfilePic = document.getElementById('currentProfilePic');

if (changeProfilePicBtn && profilePicModal) {
    changeProfilePicBtn.addEventListener('click', function(e) {
        e.preventDefault();
        // Show current profile picture in modal
        currentProfilePic.src = userAvatar.src;
        profilePicModal.style.display = 'block';
    });

    closeProfilePicModal.addEventListener('click', function() {
        profilePicModal.style.display = 'none';
    });

    window.addEventListener('click', function(event) {
        if (event.target === profilePicModal) {
            profilePicModal.style.display = 'none';
        }
    });

    selectPicBtn.addEventListener('click', function() {
        profilePicInput.click();
    });

    profilePicInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                currentProfilePic.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    });

    profilePicForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const file = profilePicInput.files[0];
        if (!file) {
            showToast('Please select a picture first', 'error');
            return;
        }

        try {
            const formData = new FormData();
            formData.append('avatar', file);

            const response = await fetch(`${API_BASE_URL}/profile/avatar`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formData
            });

            const data = await response.json();
            if (data.success) {
                // Update the avatar in the UI with the full URL
                userAvatar.src = `${API_BASE_URL}${data.user.avatar}`;
                showToast('Profile picture updated successfully', 'success');
                profilePicModal.style.display = 'none';
                // Clear the file input
                profilePicInput.value = '';
            } else {
                throw new Error(data.message);
            }
        } catch (err) {
            showToast('Error updating profile picture: ' + err.message, 'error');
        }
    });
}

// Search handler
const handleSearch = (e) => {
    e.preventDefault();
    const query = searchInput.value.trim().toLowerCase();
    if (!query) {
        renderPrograms(allPrograms);
        renderProducts(allProducts);
        return;
    }
    const filteredPrograms = allPrograms.filter(p =>
        p.name.toLowerCase().includes(query) ||
        (p.description && p.description.toLowerCase().includes(query))
    );
    const filteredProducts = allProducts.filter(p =>
        p.name.toLowerCase().includes(query)
    );
    renderPrograms(filteredPrograms);
    renderProducts(filteredProducts);
};

searchForm.addEventListener('submit', handleSearch);
searchInput.addEventListener('input', handleSearch); 