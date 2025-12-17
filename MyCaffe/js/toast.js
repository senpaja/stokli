/**
 * TOAST.JS
 * 
 * Modul za prikaz toast notifikacija.
 * Omogućava prikaz success, error i warning poruka.
 */

// Konfiguracija toast-a
const TOAST_CONFIG = {
    DURATION: 3000, // 3 sekunde
    POSITION: 'top-right', // top-right, top-left, bottom-right, bottom-left
    ANIMATION_DURATION: 300 // ms
};

// Tipovi toast-a
const TOAST_TYPES = {
    SUCCESS: 'success',
    ERROR: 'error',
    WARNING: 'warning',
    INFO: 'info'
};

/**
 * Prikazuje toast notifikaciju
 * @param {string} message - Poruka za prikaz
 * @param {string} type - Tip toast-a (success, error, warning, info)
 * @param {number} duration - Trajanje u milisekundama (opciono)
 */
function showToast(message, type = TOAST_TYPES.INFO, duration = TOAST_CONFIG.DURATION) {
    // Kreira toast container ako ne postoji
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = `toast-container toast-${TOAST_CONFIG.POSITION}`;
        document.body.appendChild(container);
    }

    // Kreira toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Dodaje ikonu
    const icon = getToastIcon(type);
    toast.innerHTML = `
        <div class="toast-icon">${icon}</div>
        <div class="toast-message">${escapeHtml(message)}</div>
        <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;

    // Dodaje toast u container
    container.appendChild(toast);

    // Animacija ulaska
    setTimeout(() => {
        toast.classList.add('toast-show');
    }, 10);

    // Automatsko uklanjanje
    if (duration > 0) {
        setTimeout(() => {
            removeToast(toast);
        }, duration);
    }
}

/**
 * Uklanja toast notifikaciju
 * @param {HTMLElement} toast - Toast element
 */
function removeToast(toast) {
    toast.classList.remove('toast-show');
    toast.classList.add('toast-hide');
    
    setTimeout(() => {
        if (toast.parentElement) {
            toast.parentElement.removeChild(toast);
        }
    }, TOAST_CONFIG.ANIMATION_DURATION);
}

/**
 * Vraća ikonu za tip toast-a
 * @param {string} type - Tip toast-a
 * @returns {string} - HTML ikona
 */
function getToastIcon(type) {
    const icons = {
        [TOAST_TYPES.SUCCESS]: '✓',
        [TOAST_TYPES.ERROR]: '✕',
        [TOAST_TYPES.WARNING]: '⚠',
        [TOAST_TYPES.INFO]: 'ℹ'
    };
    return icons[type] || icons[TOAST_TYPES.INFO];
}

/**
 * Helper funkcije za različite tipove toast-a
 */
function showSuccess(message, duration) {
    showToast(message, TOAST_TYPES.SUCCESS, duration);
}

function showError(message, duration) {
    showToast(message, TOAST_TYPES.ERROR, duration);
}

function showWarning(message, duration) {
    showToast(message, TOAST_TYPES.WARNING, duration);
}

function showInfo(message, duration) {
    showToast(message, TOAST_TYPES.INFO, duration);
}

/**
 * Escape HTML karaktera
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Eksportujemo funkcije za globalno korišćenje
window.showToast = showToast;
window.showSuccess = showSuccess;
window.showError = showError;
window.showWarning = showWarning;
window.showInfo = showInfo;

