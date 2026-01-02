/**
 * MR Engineering Works - Main JavaScript
 * Handles frontend functionality, API calls, and WhatsApp integration
 */

// DOM Elements
const navMenu = document.querySelector('.nav-menu');
const hamburger = document.querySelector('.hamburger');
const whatsappBtn = document.querySelector('.whatsapp-btn');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initWhatsAppButton();
    loadSettings();
});

// Mobile Navigation Toggle
function initNavigation() {
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }
}

// WhatsApp Button Initialization
function initWhatsAppButton() {
    if (whatsappBtn) {
        whatsappBtn.addEventListener('click', () => {
            const settings = JSON.parse(localStorage.getItem('settings') || '{}');
            const whatsappNumber = settings.whatsappNumber || '919876543210';
            const message = encodeURIComponent("Hello MR Engineering Works, I'm interested in your products.");
            const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${message}`;
            window.open(whatsappUrl, '_blank');
        });
    }
}

// Load Settings from API
async function loadSettings() {
    try {
        const response = await fetch('/api/settings');
        if (response.ok) {
            const settings = await response.json();
            localStorage.setItem('settings', JSON.stringify(settings));
            updateHeaderInfo(settings);
        }
    } catch (error) {
        console.error('Error loading settings:', error);
    }
}

// Update Header Information
function updateHeaderInfo(settings) {
    const logo = document.querySelector('.logo h1');
    if (logo && settings.companyName) {
        logo.textContent = settings.companyName;
    }
}

// WhatsApp Order Function
function initiateWhatsAppOrder(productName) {
    const settings = JSON.parse(localStorage.getItem('settings') || '{}');
    const whatsappNumber = settings.whatsappNumber || '919876543210';
    const defaultMessage = settings.defaultOrderMessage || "Hello MR Engineering Works,\n\nI want to order the following product:\n\nProduct Name:\nQuantity:\nCustom Requirement (if any):";
    
    let message = defaultMessage;
    if (productName) {
        message = message.replace('Product Name:', `Product Name: ${productName}`);
    }
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    
    // Open WhatsApp in new tab
    window.open(whatsappUrl, '_blank');
    
    // Track WhatsApp click (optional)
    trackWhatsAppClick(productName);
}

// Track WhatsApp Clicks
async function trackWhatsAppClick(productName) {
    try {
        await fetch('/api/enquiries', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                type: 'whatsapp_click',
                productName: productName || 'Unknown Product',
                source: 'website'
            })
        });
    } catch (error) {
        console.error('Error tracking WhatsApp click:', error);
    }
}

// Contact Form Handler
async function handleContactForm(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    // Basic validation
    if (!data.name || !data.email || !data.message) {
        showAlert('Please fill in all required fields.', 'error');
        return;
    }
    
    try {
        const response = await fetch('/api/enquiries', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                type: 'contact_form',
                name: data.name,
                email: data.email,
                phone: data.phone || '',
                message: data.message,
                source: 'contact_page'
            })
        });
        
        if (response.ok) {
            showAlert('Thank you for your message! We will get back to you soon.', 'success');
            form.reset();
        } else {
            showAlert('There was an error sending your message. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Error submitting form:', error);
        showAlert('There was an error sending your message. Please try again.', 'error');
    }
}

// Show Alert Messages
function showAlert(message, type = 'success') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert ${type}`;
    alertDiv.textContent = message;
    
    // Find the first form or section to insert the alert
    const container = document.querySelector('.contact-form') || document.querySelector('.section') || document.body;
    container.insertBefore(alertDiv, container.firstChild);
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        alertDiv.classList.add('show');
        setTimeout(() => {
            alertDiv.remove();
        }, 5000);
    }, 100);
}

// Utility Functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Export functions for use in other files
window.MREngineering = {
    initiateWhatsAppOrder,
    handleContactForm,
    showAlert,
    formatCurrency,
    formatDate
};
