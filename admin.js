/**
 * Admin Panel JavaScript
 * Handles authentication, dashboard functionality, and CRUD operations
 */

// Global variables
let isAuthenticated = false;
let currentProducts = [];
let currentSettings = {};

// DOM Elements
const loginModal = document.getElementById('login-modal');
const adminDashboard = document.getElementById('admin-dashboard');
const loginForm = document.getElementById('login-form');
const loginMessage = document.getElementById('login-message');
const logoutBtn = document.getElementById('logout-btn');

// Dashboard Elements
const sidebarNav = document.querySelector('.sidebar-nav');
const tabContents = document.querySelectorAll('.tab-content');
const navItems = document.querySelectorAll('.nav-item');

// Dashboard Stats
const totalProductsEl = document.getElementById('total-products');
const totalEnquiriesEl = document.getElementById('total-enquiries');
const whatsappClicksEl = document.getElementById('whatsapp-clicks');
const recentEnquiriesList = document.getElementById('recent-enquiries-list');

// Products Elements
const productsList = document.getElementById('products-list');
const addProductBtn = document.getElementById('add-product-btn');

// Settings Elements
const settingsForm = document.getElementById('settings-form');

// Enquiries Elements
const enquiriesList = document.getElementById('enquiries-list');

// Product Modal Elements
const productModal = document.getElementById('product-modal');
const productForm = document.getElementById('product-form');
const productModalTitle = document.getElementById('product-modal-title');
const productFormBtnText = document.getElementById('product-form-btn-text');
const closeProductModal = document.getElementById('close-product-modal');
const cancelProductBtn = document.getElementById('cancel-product-btn');
const productIdInput = document.getElementById('product-id');
const productNameInput = document.getElementById('product-name');
const productPriceInput = document.getElementById('product-price');
const productDescriptionInput = document.getElementById('product-description');
const productImageInput = document.getElementById('product-image');
const imagePreview = document.getElementById('image-preview');
const previewImg = document.getElementById('preview-img');
const removeImageBtn = document.getElementById('remove-image');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    initEventListeners();
    loadInitialData();
});

// Authentication
function initAuth() {
    // Check if already authenticated
    const token = localStorage.getItem('admin_token');
    if (token) {
        isAuthenticated = true;
        showDashboard();
    } else {
        showLogin();
    }
}

function showLogin() {
    loginModal.classList.add('active');
    adminDashboard.style.display = 'none';
}

function showDashboard() {
    loginModal.classList.remove('active');
    adminDashboard.style.display = 'flex';
}

// Event Listeners
function initEventListeners() {
    // Login Form
    loginForm.addEventListener('submit', handleLogin);
    
    // Logout
    logoutBtn.addEventListener('click', handleLogout);
    
    // Sidebar Navigation
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = item.getAttribute('data-tab');
            switchTab(tab);
        });
    });
    
    // Products
    addProductBtn.addEventListener('click', () => openProductModal());
    
    // Settings Form
    settingsForm.addEventListener('submit', handleSettingsSubmit);
    
    // Product Modal
    closeProductModal.addEventListener('click', closeProductModalHandler);
    cancelProductBtn.addEventListener('click', closeProductModalHandler);
    productForm.addEventListener('submit', handleProductSubmit);
    productImageInput.addEventListener('change', handleImagePreview);
    removeImageBtn.addEventListener('click', removeImagePreview);
}

// Login Handler
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('admin-username').value;
    const password = document.getElementById('admin-password').value;
    
    try {
        const response = await fetch('/api/admin/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });
        
        if (response.ok) {
            const data = await response.json();
            if (data.success) {
                localStorage.setItem('admin_token', 'authenticated');
                isAuthenticated = true;
                showDashboard();
                loadInitialData();
                showMessage('Login successful!', 'success');
            }
        } else {
            showMessage('Invalid credentials. Default: admin/admin123', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showMessage('Login failed. Please try again.', 'error');
    }
}

// Logout Handler
function handleLogout() {
    localStorage.removeItem('admin_token');
    isAuthenticated = false;
    showLogin();
    loginForm.reset();
    showMessage('Logged out successfully', 'success');
}

// Tab Switching
function switchTab(tabName) {
    // Update sidebar active state
    navItems.forEach(item => {
        if (item.getAttribute('data-tab') === tabName) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
    
    // Show/hide tab content
    tabContents.forEach(content => {
        if (content.id === `${tabName}-tab`) {
            content.classList.add('active');
        } else {
            content.classList.remove('active');
        }
    });
    
    // Load tab-specific data
    if (tabName === 'dashboard') {
        loadDashboardData();
    } else if (tabName === 'products') {
        loadProducts();
    } else if (tabName === 'settings') {
        loadSettings();
    } else if (tabName === 'enquiries') {
        loadEnquiries();
    }
}

// Data Loading
async function loadInitialData() {
    if (!isAuthenticated) return;
    
    await loadDashboardData();
    await loadProducts();
    await loadSettings();
    await loadEnquiries();
}

async function loadDashboardData() {
    try {
        const response = await fetch('/api/admin/dashboard');
        if (response.ok) {
            const data = await response.json();
            
            totalProductsEl.textContent = data.totalProducts;
            totalEnquiriesEl.textContent = data.totalEnquiries;
            
            // Count WhatsApp clicks
            const whatsappClicks = data.recentEnquiries.filter(item => 
                item.type === 'whatsapp_click'
            ).length;
            whatsappClicksEl.textContent = whatsappClicks;
            
            // Display recent enquiries
            displayRecentEnquiries(data.recentEnquiries);
        }
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

async function loadProducts() {
    try {
        const response = await fetch('/api/admin/products');
        if (response.ok) {
            currentProducts = await response.json();
            displayProducts(currentProducts);
        }
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

async function loadSettings() {
    try {
        const response = await fetch('/api/admin/settings');
        if (response.ok) {
            currentSettings = await response.json();
            populateSettingsForm(currentSettings);
        }
    } catch (error) {
        console.error('Error loading settings:', error);
    }
}

async function loadEnquiries() {
    try {
        const response = await fetch('/api/enquiries');
        if (response.ok) {
            const enquiries = await response.json();
            displayEnquiries(enquiries);
        }
    } catch (error) {
        console.error('Error loading enquiries:', error);
    }
}

// Display Functions
function displayProducts(products) {
    if (products.length === 0) {
        productsList.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">No products found. Add your first product!</p>';
        return;
    }
    
    productsList.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">
                <img src="/uploads/${product.image}" alt="${product.name}" onerror="this.parentElement.style.background='#f0f0f0'; this.parentElement.innerHTML='<i class=\'fas fa-image\' style=\'font-size: 3rem; color: #ccc;\'></i><p style=\'margin-top: 1rem; color: #666;\'>Image not available</p>';">
            </div>
            <div class="product-content">
                <h3 class="product-title">${product.name}</h3>
                <div class="product-price">${product.priceRange}</div>
                <p class="product-description">${product.description}</p>
                <div class="product-actions">
                    <button class="btn-primary" onclick="editProduct('${product.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-secondary" onclick="deleteProduct('${product.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function displayRecentEnquiries(enquiries) {
    if (enquiries.length === 0) {
        recentEnquiriesList.innerHTML = '<p style="color: #666; text-align: center; padding: 1rem;">No recent enquiries</p>';
        return;
    }
    
    recentEnquiriesList.innerHTML = enquiries.slice(0, 5).map(enquiry => `
        <div class="activity-item">
            <h4>${enquiry.type === 'contact_form' ? 'Contact Form' : 'WhatsApp Click'}</h4>
            <p><strong>${enquiry.name || enquiry.productName || 'Anonymous'}</strong> - ${new Date(enquiry.timestamp).toLocaleString()}</p>
        </div>
    `).join('');
}

function displayEnquiries(enquiries) {
    if (enquiries.length === 0) {
        enquiriesList.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">No enquiries yet</p>';
        return;
    }
    
    enquiriesList.innerHTML = enquiries.map(enquiry => `
        <div class="enquiry-card">
            <div class="enquiry-header">
                <h3>${enquiry.name || enquiry.productName || 'Anonymous'}</h3>
                <span class="enquiry-type">${enquiry.type}</span>
            </div>
            <div class="enquiry-content">
                <div class="enquiry-field">
                    <label>Email</label>
                    <p>${enquiry.email || 'N/A'}</p>
                </div>
                <div class="enquiry-field">
                    <label>Phone</label>
                    <p>${enquiry.phone || 'N/A'}</p>
                </div>
                <div class="enquiry-field full-width">
                    <label>Message</label>
                    <p>${enquiry.message || enquiry.productName || 'No message'}</p>
                </div>
                <div class="enquiry-field">
                    <label>Date</label>
                    <p>${new Date(enquiry.timestamp).toLocaleString()}</p>
                </div>
                <div class="enquiry-field">
                    <label>Source</label>
                    <p>${enquiry.source || 'Unknown'}</p>
                </div>
            </div>
        </div>
    `).join('');
}

function populateSettingsForm(settings) {
    document.getElementById('company-name').value = settings.companyName || '';
    document.getElementById('tagline').value = settings.tagline || '';
    document.getElementById('address').value = settings.address || '';
    document.getElementById('phone').value = settings.phone || '';
    document.getElementById('whatsapp-number').value = settings.whatsappNumber || '';
    document.getElementById('about-content').value = settings.aboutContent || '';
    document.getElementById('default-order-message').value = settings.defaultOrderMessage || '';
}

// Product Modal Functions
function openProductModal(productId = null) {
    if (productId) {
        // Edit mode
        const product = currentProducts.find(p => p.id === productId);
        if (product) {
            productModalTitle.textContent = 'Edit Product';
            productFormBtnText.textContent = 'Update Product';
            productIdInput.value = product.id;
            productNameInput.value = product.name;
            productPriceInput.value = product.priceRange;
            productDescriptionInput.value = product.description;
            
            // Note: Image preview would need additional implementation for existing images
            imagePreview.style.display = 'none';
        }
    } else {
        // Add mode
        productModalTitle.textContent = 'Add Product';
        productFormBtnText.textContent = 'Save Product';
        productForm.reset();
        productIdInput.value = '';
        imagePreview.style.display = 'none';
    }
    
    productModal.classList.add('active');
}

function closeProductModalHandler() {
    productModal.classList.remove('active');
    productForm.reset();
    imagePreview.style.display = 'none';
}

// Image Preview Functions
function handleImagePreview(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            previewImg.src = e.target.result;
            imagePreview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

function removeImagePreview() {
    productImageInput.value = '';
    imagePreview.style.display = 'none';
    previewImg.src = '';
}

// Form Submission Handlers
async function handleProductSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(productForm);
    const productId = productIdInput.value;
    
    try {
        if (productId) {
            // Update product
            const response = await fetch(`/api/admin/products/${productId}`, {
                method: 'PUT',
                body: formData
            });
            
            if (response.ok) {
                showMessage('Product updated successfully!', 'success');
                closeProductModalHandler();
                loadProducts();
            } else {
                showMessage('Error updating product', 'error');
            }
        } else {
            // Create product
            const response = await fetch('/api/admin/products', {
                method: 'POST',
                body: formData
            });
            
            if (response.ok) {
                showMessage('Product added successfully!', 'success');
                closeProductModalHandler();
                loadProducts();
            } else {
                showMessage('Error adding product', 'error');
            }
        }
    } catch (error) {
        console.error('Product submission error:', error);
        showMessage('Error submitting form', 'error');
    }
}

async function handleSettingsSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(settingsForm);
    const settings = Object.fromEntries(formData);
    
    try {
        const response = await fetch('/api/admin/settings', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(settings)
        });
        
        if (response.ok) {
            showMessage('Settings saved successfully!', 'success');
            loadInitialData(); // Reload all data to reflect changes
        } else {
            showMessage('Error saving settings', 'error');
        }
    } catch (error) {
        console.error('Settings submission error:', error);
        showMessage('Error submitting form', 'error');
    }
}

// CRUD Operations
async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/admin/products/${productId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showMessage('Product deleted successfully!', 'success');
            loadProducts();
            loadDashboardData();
        } else {
            showMessage('Error deleting product', 'error');
        }
    } catch (error) {
        console.error('Delete product error:', error);
        showMessage('Error deleting product', 'error');
    }
}

// Global Functions (for onclick handlers)
window.editProduct = function(productId) {
    openProductModal(productId);
};

window.deleteProduct = function(productId) {
    deleteProduct(productId);
};

// Utility Functions
function showMessage(message, type = 'success') {
    loginMessage.textContent = message;
    loginMessage.className = `message ${type} show`;
    
    setTimeout(() => {
        loginMessage.classList.remove('show');
    }, 3000);
}

// Authentication check for API calls
function getAuthHeaders() {
    return {
        'Authorization': `Basic ${btoa('admin:admin123')}`
    };
}
