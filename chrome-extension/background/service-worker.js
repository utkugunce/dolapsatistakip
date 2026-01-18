// Service Worker for Dolap Asistanı
// Handles background tasks

chrome.runtime.onInstalled.addListener(() => {
    console.log('Dolap Asistanı yüklendi!');
});

// Optional: Badge to show product count
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'updateBadge') {
        chrome.action.setBadgeText({ text: request.count.toString() });
        chrome.action.setBadgeBackgroundColor({ color: '#667eea' });
    }
});
