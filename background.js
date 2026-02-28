// background.js — Service Worker de l'extension Métalo
// Gère le toggle du clavier via un clic sur l'icône de l'extension

chrome.action.onClicked.addListener(async (tab) => {
    // On ne peut pas injecter dans les pages chrome:// ou les pages de la boutique
    if (!tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://') || tab.url.startsWith('https://chrome.google.com/')) {
        return;
    }
    try {
        await chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_KEYBOARD' });
    } catch (e) {
        // Le content script n'est pas encore chargé sur cette page (ex: page ouverte avant l'installation)
        // On l'injecte manuellement puis on renvoie le message
        await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['content.js']
        });
        await chrome.scripting.insertCSS({
            target: { tabId: tab.id },
            files: ['content.css']
        });
        // Petit délai pour laisser le script s'initialiser
        setTimeout(() => {
            chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_KEYBOARD' });
        }, 100);
    }
});
