// Dolap Asistanı - Content Script
// Bu script Dolap.com sayfalarına enjekte edilir

console.log('🛍️ Dolap Asistanı yüklendi!');

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'fillForm') {
        const success = fillDolapForm(request.product);
        sendResponse({ success });
    }
    return true;
});

function fillDolapForm(product) {
    try {
        // Dolap'ın ürün ekleme formundaki alanları bul
        // Not: Dolap'ın DOM yapısı değişebilir, bu seçiciler güncellenebilir

        // Başlık alanı
        const titleInput = document.querySelector('input[name="title"], input[placeholder*="Başlık"], #title');
        if (titleInput) {
            titleInput.value = product.title;
            titleInput.dispatchEvent(new Event('input', { bubbles: true }));
        }

        // Açıklama alanı
        const descriptionInput = document.querySelector('textarea[name="description"], textarea[placeholder*="Açıklama"], #description');
        if (descriptionInput) {
            descriptionInput.value = product.description || '';
            descriptionInput.dispatchEvent(new Event('input', { bubbles: true }));
        }

        // Fiyat alanı - Alış fiyatının 1.5-2 katı önerilir
        const priceInput = document.querySelector('input[name="price"], input[placeholder*="Fiyat"], #price');
        if (priceInput && product.purchasePrice) {
            const suggestedPrice = Math.ceil(product.purchasePrice * 1.8); // %80 kar marjı
            priceInput.value = suggestedPrice;
            priceInput.dispatchEvent(new Event('input', { bubbles: true }));
        }

        // Marka alanı
        const brandInput = document.querySelector('input[name="brand"], input[placeholder*="Marka"], #brand');
        if (brandInput && product.brand) {
            brandInput.value = product.brand;
            brandInput.dispatchEvent(new Event('input', { bubbles: true }));
        }

        // Beden alanı
        const sizeInput = document.querySelector('input[name="size"], select[name="size"], #size');
        if (sizeInput && product.size) {
            if (sizeInput.tagName === 'SELECT') {
                // Dropdown için
                const option = Array.from(sizeInput.options).find(opt =>
                    opt.text.toLowerCase().includes(product.size.toLowerCase())
                );
                if (option) {
                    sizeInput.value = option.value;
                    sizeInput.dispatchEvent(new Event('change', { bubbles: true }));
                }
            } else {
                sizeInput.value = product.size;
                sizeInput.dispatchEvent(new Event('input', { bubbles: true }));
            }
        }

        // Başarılı bildirim göster
        showNotification('✅ Form bilgileri dolduruldu!');

        return true;
    } catch (error) {
        console.error('Form doldurma hatası:', error);
        showNotification('❌ Form doldurulamadı', true);
        return false;
    }
}

function showNotification(message, isError = false) {
    // Mevcut bildirimi kaldır
    const existing = document.getElementById('dolap-asistan-notification');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.id = 'dolap-asistan-notification';
    notification.textContent = message;
    notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 20px;
    background: ${isError ? '#dc3545' : '#28a745'};
    color: white;
    border-radius: 8px;
    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    font-size: 14px;
    font-weight: 500;
    z-index: 999999;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    animation: slideIn 0.3s ease;
  `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// CSS animasyonları ekle
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100px); opacity: 0; }
  }
`;
document.head.appendChild(style);
