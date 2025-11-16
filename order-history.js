// Add these utility functions at the top
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatPrice(price) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(price);
}

// Function to fetch and display orders
async function loadOrderHistory() {
    try {
        const response = await fetch('http://localhost:5000/api/user/orders', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch orders');
        }
        
        displayOrders(data.orders);
    } catch (err) {
        console.error('Error loading orders:', err);
        const ordersContainer = document.getElementById('ordersContainer');
        ordersContainer.innerHTML = `
            <div class="error-message">
                <p>Error loading orders: ${err.message}</p>
            </div>
        `;
    }
}

function displayOrders(orders) {
    const ordersContainer = document.getElementById('ordersContainer');
    if (!orders || !orders.length) {
        ordersContainer.innerHTML = '<p class="no-orders">No orders found</p>';
        return;
    }

    ordersContainer.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <div class="order-info">
                    <h3>Order #${order.id}</h3>
                    <p class="order-date">${formatDate(order.orderDate)}</p>
                </div>
                <div class="order-status ${order.status?.toLowerCase() || 'pending'}">
                    ${order.status || 'Pending'}
                </div>
            </div>
            <div class="order-items">
                <h4>Items:</h4>
                <p>${order.orderItems || 'No items'}</p>
            </div>
            <div class="order-total">
                <strong>Total:</strong> ${formatPrice(order.total)}
            </div>
        </div>
    `).join('');
}

// Add CSS for order status and layout
const style = document.createElement('style');
style.textContent = `
    .order-card {
        background: white;
        border-radius: 8px;
        padding: 20px;
        margin-bottom: 20px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .order-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
    }
    .order-info h3 {
        margin: 0;
        color: #333;
    }
    .order-date {
        color: #666;
        font-size: 0.9em;
        margin: 5px 0 0;
    }
    .order-status {
        padding: 6px 12px;
        border-radius: 4px;
        font-size: 0.9em;
        font-weight: 500;
    }
    .order-status.pending {
        background-color: #fff3cd;
        color: #856404;
    }
    .order-status.confirmed {
        background-color: #cce5ff;
        color: #004085;
    }
    .order-status.delivered {
        background-color: #d4edda;
        color: #155724;
    }
    .order-items {
        margin: 15px 0;
        padding: 15px;
        background: #f8f9fa;
        border-radius: 4px;
    }
    .order-items h4 {
        margin: 0 0 10px;
        color: #333;
    }
    .order-total {
        text-align: right;
        font-size: 1.1em;
        color: #333;
    }
    .no-orders {
        text-align: center;
        color: #666;
        padding: 40px;
    }
    .error-message {
        text-align: center;
        color: #dc3545;
        padding: 20px;
        background: #f8d7da;
        border-radius: 4px;
        margin: 20px 0;
    }
`;
document.head.appendChild(style);

// Load orders when the page loads
document.addEventListener('DOMContentLoaded', loadOrderHistory); 