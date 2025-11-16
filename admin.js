const API_BASE_URL = 'http://localhost:5000/api/admin';
const adminContent = document.getElementById('adminContent');
const adminSectionTitle = document.getElementById('adminSectionTitle');

const sectionTemplates = {
    dashboard: (stats = {users: 0, programs: 0, products: 0}) => `
        <div class="admin-dashboard-welcome">
            <h2>Welcome, Admin!</h2>
            <p>Use the sidebar to manage users, programs, products, and orders.</p>
            <div class="dashboard-stats">
                <div class="stat-card users">
                    <i class="ri-user-3-line stat-icon"></i>
                    <div>
                        <div class="stat-number">${stats.users}</div>
                        <div class="stat-label">Users</div>
                    </div>
                </div>
                <div class="stat-card programs">
                    <i class="ri-booklet-line stat-icon"></i>
                    <div>
                        <div class="stat-number">${stats.programs}</div>
                        <div class="stat-label">Programs</div>
                    </div>
                </div>
                <div class="stat-card products">
                    <i class="ri-shopping-bag-3-line stat-icon"></i>
                    <div>
                        <div class="stat-number">${stats.products}</div>
                        <div class="stat-label">Products</div>
                    </div>
                </div>
            </div>
        </div>
    `,
    users: (users=[]) => `
      <div class="section-header">
        <h2>All Users</h2>
        <button class="add-btn" onclick="showAddUserModal()">
          <i class="ri-user-add-line"></i> Add User
        </button>
      </div>
      <table class="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Membership</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${users.map(u => `
            <tr>
              <td>${u.fullName || u.name}</td>
              <td>${u.email}</td>
              <td>${u.isAdmin ? 'Admin' : 'User'}</td>
              <td>${u.membershipType || 'Basic'}</td>
              <td>
                <button class="edit-btn" onclick="showEditUserModal('${u.id}', '${u.fullName || u.name}', '${u.email}', ${u.isAdmin}, '${u.membershipType || ''}')">
                  <i class="ri-edit-2-line"></i>
                </button>
                <button class="delete-btn" onclick="deleteUser('${u.id}')">
                  <i class="ri-delete-bin-6-line"></i>
                </button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `,
    programs: (programs=[]) => `
      <div class="section-header">
        <h2>All Programs</h2>
        <button class="add-btn" onclick="showAddProgramModal()"><i class="ri-add-box-line"></i> Add Program</button>
      </div>
      <table class="admin-table">
        <thead>
            <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Price</th>
                <th>Description</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
            ${programs.map(p => `
                <tr>
                    <td>
                        <img src="${p.image || 'assets/images/program-default.jpg'}" 
                             alt="${p.name}" 
                             style="width: 50px; height: 50px; object-fit: cover;">
                    </td>
                    <td>${p.name}</td>
                    <td>${p.price}</td>
                    <td>${p.description || ''}</td>
                    <td>
                        <button class="edit-btn" onclick="showEditProgramModal('${p.id}', '${p.name.replace(/'/g, "&#39;")}', '${p.price}', '${(p.description || '').replace(/'/g, "&#39;")}', '${(p.image || '').replace(/'/g, "&#39;")}')"><i class='ri-edit-2-line'></i></button>
                        <button class="delete-btn" onclick="deleteProgram('${p.id}')"><i class='ri-delete-bin-6-line'></i></button>
                    </td>
                </tr>
            `).join('')}
        </tbody>
      </table>
    `,
    products: (products=[]) => `
      <div class="section-header">
        <h2>All Products</h2>
        <button class="add-btn" onclick="showAddProductModal()"><i class="ri-shopping-bag-add-line"></i> Add Product</button>
      </div>
      <table class="admin-table">
        <thead><tr><th>Name</th><th>Price</th><th>Actions</th></tr></thead>
        <tbody>
          ${products.map(p => `
            <tr>
              <td>${p.name}</td>
              <td>${p.price}</td>
              <td>
                <button class="edit-btn" onclick="showEditProductModal('${p.id}', '${p.name.replace(/'/g, "&#39;")}', '${p.price}')"><i class='ri-edit-2-line'></i></button>
                <button class="delete-btn" onclick="deleteProduct('${p.id}')"><i class='ri-delete-bin-6-line'></i></button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `,
    orders: (orders=[]) => `
      <div class="section-header">
        <h2>All Orders</h2>
      </div>
      <table class="admin-table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>User</th>
            <th>Email</th>
            <th>Items</th>
            <th>Total</th>
            <th>Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${orders.map(o => `
            <tr>
              <td>${o.id}</td>
              <td>${o.userName || 'Unknown User'}</td>
              <td>${o.userEmail || 'N/A'}</td>
              <td>${o.orderItems || 'No items'}</td>
              <td>${o.total}</td>
              <td>${o.orderDate}</td>
              <td>
                <span class="order-status ${o.status?.toLowerCase() || 'pending'}">
                  ${o.status || 'Pending'}
                </span>
              </td>
              <td>
                <button class="edit-btn" onclick="showEditOrderModal('${o.id}', '${o.status || 'pending'}')">
                  <i class="ri-edit-2-line"></i>
                </button>
                <button class="delete-btn" onclick="deleteOrder('${o.id}')">
                  <i class="ri-delete-bin-6-line"></i>
                </button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `,
    feedback: (feedbacks=[]) => `
      <div class="section-header">
        <h2>User Feedback</h2>
      </div>
      <table class="admin-table">
        <thead>
          <tr>
            <th>Name</th><th>Email</th><th>Message</th><th>Date</th>
          </tr>
        </thead>
        <tbody>
          ${feedbacks.map(f => `
            <tr>
              <td>${f.name}</td>
              <td>${f.email}</td>
              <td>${f.message}</td>
             + <td>${formatFeedbackDate(f.created_at)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `
};

async function fetchSectionData(section) {
    let url = `${API_BASE_URL}/${section}`;
    if (section === 'dashboard') return null;
    const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    const data = await res.json();
    return data[section] || [];
}

async function fetchAdminStats() {
    const res = await fetch(`${API_BASE_URL}/stats`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    const data = await res.json();
    return data.stats || { users: 0, programs: 0, products: 0 };
}

async function showSection(section) {
    console.log('showSection called with:', section);

    adminSectionTitle.textContent = section.charAt(0).toUpperCase() + section.slice(1);

    if (section === 'dashboard') {
        const stats = await fetchAdminStats();
        adminContent.innerHTML = sectionTemplates.dashboard(stats);
    } else if (section === 'orders') {
        const data = await fetchSectionData('orders');
        adminContent.innerHTML = sectionTemplates.orders(data);
    } else if (section === 'feedback') {
        console.log('Attempting to load feedback section...');
        await loadFeedback();
        await fetch('http://localhost:5000/api/feedback/mark-read', { method: 'PATCH' });
        document.getElementById('feedbackCounter').style.display = 'none';
        console.log('Feedback section logic completed.');
    } else {
        const data = await fetchSectionData(section);
        adminContent.innerHTML = sectionTemplates[section](data);
    }
}

// Add event delegation for all admin-links
const adminNav = document.querySelector('.admin-sidebar nav'); // Target the nav element
if (adminNav) {
    adminNav.addEventListener('click', async (e) => {
        // Check if the clicked element (or its parent) is an admin-link
        const clickedLink = e.target.closest('.admin-link');

        if (clickedLink) {
            e.preventDefault(); // Prevent default link behavior

            const section = clickedLink.getAttribute('data-section');
            console.log('Admin link clicked (delegation). Data-section:', section); // Debug log

            // Remove active class from all links and add to the clicked one
            document.querySelectorAll('.admin-link').forEach(l => l.classList.remove('active'));
            clickedLink.classList.add('active');

            // Show the corresponding section
            await showSection(section);
        }
    });
}

document.getElementById('adminLogout').onclick = function() {
    localStorage.removeItem('token');
    window.location.href = 'join.html';
};

// Show dashboard by default
showSection('dashboard');

// --- Program Modal Logic ---
const programModal = document.getElementById('programModal');
const closeProgramModal = document.getElementById('closeProgramModal');
const programForm = document.getElementById('programForm');
const programIdInput = document.getElementById('programId');
const programNameInput = document.getElementById('programName');
const programPriceInput = document.getElementById('programPrice');
const programDescriptionInput = document.getElementById('programDescription');
const programImageInput = document.getElementById('programImage');
const programModalTitle = document.getElementById('programModalTitle');
const programDurationInput = document.getElementById('programDuration');

function showAddProgramModal() {
    programModalTitle.textContent = 'Add Program';
    programIdInput.value = '';
    programNameInput.value = '';
    programPriceInput.value = '';
    programDescriptionInput.value = '';
    programImageInput.value = '';
    programDurationInput.value = '';
    programModal.style.display = 'flex';
}

function showEditProgramModal(id, name, price, description, image) {
    programModalTitle.textContent = 'Edit Program';
    programIdInput.value = id;
    programNameInput.value = name;
    programPriceInput.value = price;
    programDescriptionInput.value = description || '';
    programImageInput.value = image || '';
    programDurationInput.value = '';
    programModal.style.display = 'flex';
}

// Add toast notification function
function showToast(message, type = 'error') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

programForm.onsubmit = async function(e) {
    e.preventDefault();
    try {
        const id = programIdInput.value;
        const name = programNameInput.value;
        const price = programPriceInput.value;
        const description = programDescriptionInput.value;
        const image = programImageInput.value;
        const duration = parseInt(programDurationInput.value, 10);
        
        if (!name || !price || isNaN(duration)) {
            showToast('Name, price, and duration are required fields');
            return;
        }

        const method = id ? 'PUT' : 'POST';
        const url = id ? `${API_BASE_URL}/programs/${id}` : `${API_BASE_URL}/programs`;
        const body = JSON.stringify({ name, price, description, image, duration });
        
        const response = await fetch(url, {
            method,
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `Bearer ${localStorage.getItem('token')}` 
            },
            body
        });

        const data = await response.json();
        
        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Failed to save program');
        }

        showToast(data.message, 'success');
        programModal.style.display = 'none';
        await showSection('programs');
    } catch (err) {
        showToast(err.message);
        console.error('Program save error:', err);
    }
};

async function deleteProgram(id) {
    if (!confirm('Are you sure you want to delete this program? This will also remove all enrollments.')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/programs/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to delete program');
        }
        
        showToast(data.message, 'success');
        await showSection('programs');
    } catch (err) {
        showToast(err.message);
        console.error('Program delete error:', err);
    }
}

// --- Product Modal Logic ---
const productModal = document.getElementById('productModal');
const closeProductModal = document.getElementById('closeProductModal');
const productForm = document.getElementById('productForm');
const productIdInput = document.getElementById('productId');
const productNameInput = document.getElementById('productName');
const productPriceInput = document.getElementById('productPrice');
const productModalTitle = document.getElementById('productModalTitle');

function showAddProductModal() {
  productModalTitle.textContent = 'Add Product';
  productIdInput.value = '';
  productNameInput.value = '';
  productPriceInput.value = '';
  productModal.style.display = 'flex';
}
function showEditProductModal(id, name, price) {
  productModalTitle.textContent = 'Edit Product';
  productIdInput.value = id;
  productNameInput.value = name;
  productPriceInput.value = price;
  productModal.style.display = 'flex';
}
closeProductModal.onclick = () => productModal.style.display = 'none';
window.addEventListener('click', (e) => { if (e.target === productModal) productModal.style.display = 'none'; });

productForm.onsubmit = async function(e) {
  e.preventDefault();
  const id = productIdInput.value;
  const name = productNameInput.value;
  const price = productPriceInput.value;
  const method = id ? 'PUT' : 'POST';
  const url = id ? `${API_BASE_URL}/products/${id}` : `${API_BASE_URL}/products`;
  const body = JSON.stringify({ name, price });
  await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
    body
  });
  productModal.style.display = 'none';
  await showSection('products');
};

async function deleteProduct(id) {
  if (!confirm('Are you sure you want to delete this product?')) return;
  
  try {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    
    const data = await response.json();
    if (data.success) {
      showToast('Product deleted successfully', 'success');
      await showSection('products');
    } else {
      throw new Error(data.message);
    }
  } catch (err) {
    showToast('Error deleting product: ' + err.message);
  }
}

// --- Order Modal Logic ---
const orderModal = document.getElementById('orderModal');
const closeOrderModal = document.getElementById('closeOrderModal');
const orderForm = document.getElementById('orderForm');
const orderIdInput = document.getElementById('orderId');
const orderUserInput = document.getElementById('orderUser');
const orderTotalInput = document.getElementById('orderTotal');
const orderModalTitle = document.getElementById('orderModalTitle');

function showEditOrderModal(id, status) {
  orderModalTitle.textContent = 'Update Order Status';
  orderIdInput.value = id;
  document.getElementById('orderStatus').value = status || 'pending';
  orderModal.style.display = 'flex';
}
closeOrderModal.onclick = () => orderModal.style.display = 'none';
window.addEventListener('click', (e) => { if (e.target === orderModal) orderModal.style.display = 'none'; });

orderForm.onsubmit = async function(e) {
  e.preventDefault();
  try {
    const id = orderIdInput.value;
    const status = document.getElementById('orderStatus').value;
    
    const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json', 
        'Authorization': `Bearer ${localStorage.getItem('token')}` 
      },
      body: JSON.stringify({ status })
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update order');
    }
    
    showToast(data.message, 'success');
    orderModal.style.display = 'none';
    await showSection('orders');
  } catch (err) {
    showToast(err.message);
    console.error('Order update error:', err);
  }
};

async function deleteOrder(id) {
  if (!confirm('Are you sure you want to delete this order?')) return;
  
  try {
    const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    
    const data = await response.json();
    if (data.success) {
      showToast('Order deleted successfully', 'success');
      await showSection('orders');
    } else {
      throw new Error(data.message);
    }
  } catch (err) {
    showToast('Error deleting order: ' + err.message);
  }
}

function showAddUserModal() {
    // Show the user modal for adding a new user
    document.getElementById('userModalTitle').textContent = 'Add User';
    document.getElementById('userId').value = '';
    document.getElementById('userFullName').value = '';
    document.getElementById('userEmail').value = '';
    document.getElementById('userPassword').value = '';
    document.getElementById('userIsAdmin').checked = false;
    document.getElementById('userModal').style.display = 'flex';
}

function showEditUserModal(id, fullName, email, isAdmin, membershipType) {
    document.getElementById('userModalTitle').textContent = 'Edit User';
    document.getElementById('userId').value = id;
    document.getElementById('userFullName').value = fullName;
    document.getElementById('userEmail').value = email;
    document.getElementById('userIsAdmin').checked = isAdmin;
    document.getElementById('userMembershipType').value = membershipType || 'basic';
    document.getElementById('userPassword').value = ''; // Clear password field for edit
    document.getElementById('userModal').style.display = 'flex';
}

const userForm = document.getElementById('userForm');
userForm.onsubmit = async function(e) {
    e.preventDefault();
    try {
        const userIdInput = document.getElementById('userId');
        const userFullNameInput = document.getElementById('userFullName');
        const userEmailInput = document.getElementById('userEmail');
        const userPasswordInput = document.getElementById('userPassword');
        const userIsAdminInput = document.getElementById('userIsAdmin');
        const userMembershipTypeInput = document.getElementById('userMembershipType');

        if (!userIdInput || !userFullNameInput || !userEmailInput || !userPasswordInput || !userIsAdminInput || !userMembershipTypeInput) {
            console.error('User form input element not found! userId:', !!userIdInput, 'fullName:', !!userFullNameInput, 'email:', !!userEmailInput, 'password:', !!userPasswordInput, 'isAdmin:', !!userIsAdminInput, 'membershipType:', !!userMembershipTypeInput);
            showToast('Error: Required form element is missing. Check console.');
            return;
        }

        const id = userIdInput.value;
        const fullName = userFullNameInput.value;
        const email = userEmailInput.value;
        const password = userPasswordInput.value;
        const isAdmin = userIsAdminInput.checked;
        const membershipType = userMembershipTypeInput.value;

        if (!fullName || !email) {
            showToast('Name and email are required fields');
            return;
        }

        if (!id && !password) {
            showToast('Password is required for new users');
            return;
        }

        const method = id ? 'PUT' : 'POST';
        const url = id ? `${API_BASE_URL}/users/${id}` : `${API_BASE_URL}/users`;
        
        const body = JSON.stringify({
            fullName,
            email,
            isAdmin,
            membershipType,
            ...(password && { password })
        });

        console.log('Saving user:', body);

        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body
        });

        const data = await response.json();
        if (!response.ok || !data.success) {
            const errorMsg = data.message || `Failed to save user. Status: ${response.status}`;
            console.error('User save failed:', errorMsg, data);
            throw new Error(errorMsg);
        }

        showToast(data.message, 'success');
        document.getElementById('userModal').style.display = 'none';
        await showSection('users');
    } catch (err) {
        showToast('Error saving user: ' + err.message);
        console.error('User save error catch:', err);
    }
};

async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user? This will also delete all their orders, cart items, and program enrollments.')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/users/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'Failed to delete user');
        }
        
        showToast(data.message, 'success');
        await showSection('users');
    } catch (err) {
        showToast(err.message);
        console.error('User delete error:', err);
    }
}

function requireAdmin(req, res, next) {
    if (!req.user || !req.user.isAdmin) {
        return res.status(403).json({ success: false, message: 'Forbidden: Admins only' });
    }
    next();
}

// Add CSS for order status
const style = document.createElement('style');
style.textContent = `
  .order-status {
    padding: 4px 8px;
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
    max-width: 300px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .admin-table td {
    vertical-align: middle;
  }
`;
document.head.appendChild(style);

// Add Feedback nav link above logout
const nav = document.querySelector('nav');
const logoutLink = document.getElementById('adminLogout'); // Get logout link by ID

if (nav && logoutLink && !document.getElementById('feedbackNav')) {
  const feedbackLink = document.createElement('a');
  feedbackLink.href = '#';
  feedbackLink.id = 'feedbackNav';
  feedbackLink.className = 'admin-link'; // Keep admin-link class for styling
  feedbackLink.setAttribute('data-section', 'feedback'); // For section switching
  feedbackLink.innerHTML = '<i class="ri-message-2-line"></i> Feedback <span id="feedbackCounter" class="badge" style="display:none;">0</span>';

  // Insert the feedback link directly before the logout link element
  nav.insertBefore(feedbackLink, logoutLink);
}

async function loadFeedback() {
    console.log('Fetching feedback data from:', 'http://localhost:5000/api/feedback');
    try {
        const res = await fetch('http://localhost:5000/api/feedback', {
             headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } // Assuming feedback also needs auth
        });

        if (!res.ok) { // Check if the HTTP status is OK (200-299)
            const errorBody = await res.text();
            console.error('Failed to fetch feedback: HTTP Status', res.status, 'Body:', errorBody);
            // Display an error to the admin user
            document.getElementById('adminContent').innerHTML = '<div class="error-message">Error loading feedback: Server responded with status ' + res.status + '.</div>';
            return; // Stop execution if fetch failed
        }

        const data = await res.json();
        console.log('Feedback data received:', data);

        if (data.success) {
            console.log('Rendering feedback table...');

            // --- ADD THIS LOOP AND LOG ---
            if (data.feedbacks && Array.isArray(data.feedbacks)) {
                data.feedbacks.forEach((feedback, index) => {
                    console.log(`Feedback ${index}: created_at =`, feedback.created_at, typeof feedback.created_at);
                });
            }
            // --- END ADD ---

            // Assuming adminContent is where sections are rendered
            document.getElementById('adminContent').innerHTML = sectionTemplates.feedback(data.feedbacks);
            console.log('Feedback table rendered.');
        } else {
            console.error('Feedback API returned success: false', data.message);
            // Display an error to the admin user
             document.getElementById('adminContent').innerHTML = `<div class="error-message">Error: ${data.message || 'Failed to load feedback.'}</div>`;
        }
    } catch (err) {
        console.error('Error in loadFeedback fetch/processing:', err);
        // Display a connection error to the admin user
         document.getElementById('adminContent').innerHTML = '<div class="error-message">Connection error loading feedback. Ensure backend is running.</div>';
    }
}

// Poll for new feedback count
setInterval(async () => {
  const res = await fetch('http://localhost:5000/api/feedback/new-count');
  const data = await res.json();
  const badge = document.getElementById('feedbackCounter');
  if (data.success && data.count > 0) {
    badge.textContent = data.count;
    badge.style.display = 'inline-block';
  } else {
    badge.style.display = 'none';
  }
}, 10000);

// Helper function to format date for display
function formatFeedbackDate(dateValue) {
    if (!dateValue) {
        return 'No Date Provided';
    }
    try {
        const date = new Date(dateValue);
        if (isNaN(date.getTime())) {
            console.warn('formatFeedbackDate: Failed to parse date value:', dateValue);
            return 'Invalid Date';
        }
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Months are 0-indexed
        const day = date.getDate().toString().padStart(2, '0');
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const seconds = date.getSeconds().toString().padStart(2, '0');

        // Format as YYYY-MM-DD HH:mm:ss
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

    } catch (error) {
        console.error('formatFeedbackDate: Error processing date value:', dateValue, error);
        return 'Invalid Date';
    }
} 