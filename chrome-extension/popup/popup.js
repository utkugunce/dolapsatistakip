// Configuration
const API_BASE_URL = 'http://localhost:3000';

// DOM Elements
const connectionStatus = document.getElementById('connection-status');
const productList = document.getElementById('product-list');
const selectedProductDiv = document.getElementById('selected-product');
const btnCopyDescription = document.getElementById('btn-copy-description');
const btnFillForm = document.getElementById('btn-fill-form');

// State
let products = [];
let selectedProduct = null;

// Initialize
document.addEventListener('DOMContentLoaded', init);

async function init() {
    await checkConnection();
    await loadProducts();
    setupEventListeners();
}

async function checkConnection() {
    const statusDot = connectionStatus.querySelector('.status-dot');
    const statusText = connectionStatus.querySelector('.status-text');

    try {
        const response = await fetch(`${API_BASE_URL}/api/health`);
        if (response.ok) {
            statusDot.classList.add('connected');
            statusText.textContent = 'Uygulama bağlı';
        } else {
            throw new Error('API not responding');
        }
    } catch (error) {
        statusDot.classList.add('error');
        statusText.textContent = 'Bağlantı hatası - localhost:3000 açık mı?';
    }
}

async function loadProducts() {
    try {
        // For now, we'll use a simple fetch to localhost
        // In production, this would need CORS configuration
        const response = await fetch(`${API_BASE_URL}/api/products`);

        if (!response.ok) {
            throw new Error('Failed to fetch products');
        }

        products = await response.json();
        renderProducts();
    } catch (error) {
        console.error('Error loading products:', error);
        productList.innerHTML = `
      <div class="empty-state">
        <p>⚠️ Ürünler yüklenemedi</p>
        <p style="margin-top: 8px; font-size: 10px;">Uygulamanın çalıştığından emin olun</p>
      </div>
    `;
    }
}

function renderProducts() {
    if (products.length === 0) {
        productList.innerHTML = `
      <div class="empty-state">
        <p>📦 Henüz satışta ürün yok</p>
        <p style="margin-top: 8px; font-size: 10px;">Uygulamadan ürün ekleyin</p>
      </div>
    `;
        return;
    }

    // Filter only FOR_SALE products
    const forSaleProducts = products.filter(p => p.status === 'FOR_SALE');

    if (forSaleProducts.length === 0) {
        productList.innerHTML = `
      <div class="empty-state">
        <p>✅ Tüm ürünler satıldı!</p>
      </div>
    `;
        return;
    }

    productList.innerHTML = forSaleProducts.map(product => `
    <div class="product-item" data-id="${product.id}">
      <img src="${product.images?.[0] || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22/>'}" alt="${product.title}">
      <div class="info">
        <div class="title">${product.title}</div>
        <div class="brand">${product.brand || 'Marka belirtilmemiş'}</div>
      </div>
      <div class="price">₺${product.purchasePrice}</div>
    </div>
  `).join('');

    // Add click listeners
    productList.querySelectorAll('.product-item').forEach(item => {
        item.addEventListener('click', () => selectProduct(item.dataset.id));
    });
}

function selectProduct(productId) {
    // Update selection in list
    productList.querySelectorAll('.product-item').forEach(item => {
        item.classList.toggle('selected', item.dataset.id === productId);
    });

    // Find product
    selectedProduct = products.find(p => p.id === productId);

    if (selectedProduct) {
        selectedProductDiv.classList.remove('hidden');
        selectedProductDiv.querySelector('.product-title').textContent = selectedProduct.title;
        selectedProductDiv.querySelector('.product-brand').textContent = selectedProduct.brand || '';
    }
}

function setupEventListeners() {
    btnCopyDescription.addEventListener('click', copyDescription);
    btnFillForm.addEventListener('click', fillDolapForm);
}

async function copyDescription() {
    if (!selectedProduct) return;

    const description = selectedProduct.description || 'Açıklama mevcut değil';

    try {
        await navigator.clipboard.writeText(description);
        btnCopyDescription.textContent = '✅ Kopyalandı!';
        setTimeout(() => {
            btnCopyDescription.textContent = '📋 Açıklamayı Kopyala';
        }, 2000);
    } catch (error) {
        console.error('Failed to copy:', error);
    }
}

async function fillDolapForm() {
    if (!selectedProduct) return;

    // Send message to content script
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab.url.includes('dolap.com')) {
        alert('Bu özellik sadece Dolap.com sayfasında çalışır!');
        return;
    }

    chrome.tabs.sendMessage(tab.id, {
        action: 'fillForm',
        product: selectedProduct
    }, (response) => {
        if (response?.success) {
            btnFillForm.textContent = '✅ Form Dolduruldu!';
            setTimeout(() => {
                btnFillForm.textContent = '✨ Formu Doldur';
            }, 2000);
        }
    });
}
