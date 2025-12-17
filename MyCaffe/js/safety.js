/**
 * SAFETY.JS
 * 
 * Modul za zaštitu od grešaka i zloupotrebe.
 * Implementira rate-limiting, debounce i error prevention.
 */

// Rate limiting konfiguracija
const RATE_LIMIT_CONFIG = {
    SEND_TREBOVANJE: {
        maxAttempts: 1, // Maksimalan broj pokušaja
        timeWindow: 5000, // 5 sekundi
        cooldown: 10000 // 10 sekundi cooldown nakon slanja
    }
};

// Praćenje poslednjih akcija
let lastActions = {
    sendTrebovanje: {
        timestamp: null,
        count: 0,
        lastCartHash: null
    }
};

/**
 * Generiše hash korpe za proveru duplikata
 * @param {Array} cart - Korpa artikala
 * @returns {string} - Hash korpe
 */
function generateCartHash(cart) {
    if (!cart || cart.length === 0) {
        return '';
    }

    // Sortira artikle i kreira hash
    const sorted = cart
        .map(item => `${item.name}:${item.quantity}:${item.section}`)
        .sort()
        .join('|');
    
    // Jednostavna hash funkcija
    let hash = 0;
    for (let i = 0; i < sorted.length; i++) {
        const char = sorted.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString();
}

/**
 * Proverava da li je korisnik pokušao da pošalje isto trebovanje ponovo
 * @param {Array} cart - Korpa artikala
 * @returns {Object} - { isDuplicate: boolean, message: string }
 */
function checkDuplicateTrebovanje(cart) {
    const cartHash = generateCartHash(cart);
    const lastAction = lastActions.sendTrebovanje;

    if (lastAction.lastCartHash === cartHash && lastAction.timestamp) {
        const timeSinceLastSend = Date.now() - lastAction.timestamp;
        
        if (timeSinceLastSend < RATE_LIMIT_CONFIG.SEND_TREBOVANJE.cooldown) {
            return {
                isDuplicate: true,
                message: 'Ovo trebovanje je već poslato. Molimo sačekajte ili izmenite korpu pre ponovnog slanja.'
            };
        }
    }

    return { isDuplicate: false };
}

/**
 * Proverava rate limit za slanje trebovanja
 * @returns {Object} - { allowed: boolean, message: string, waitTime?: number }
 */
function checkRateLimit() {
    const now = Date.now();
    const lastAction = lastActions.sendTrebovanje;

    // Proverava da li je prošlo dovoljno vremena od poslednjeg slanja
    if (lastAction.timestamp) {
        const timeSinceLastSend = now - lastAction.timestamp;
        
        if (timeSinceLastSend < RATE_LIMIT_CONFIG.SEND_TREBOVANJE.cooldown) {
            const waitTime = Math.ceil((RATE_LIMIT_CONFIG.SEND_TREBOVANJE.cooldown - timeSinceLastSend) / 1000);
            return {
                allowed: false,
                message: `Molimo sačekajte ${waitTime} sekundi pre ponovnog slanja.`,
                waitTime: waitTime
            };
        }
    }

    // Proverava broj pokušaja u vremenskom prozoru
    if (lastAction.count >= RATE_LIMIT_CONFIG.SEND_TREBOVANJE.maxAttempts) {
        const timeSinceFirstAttempt = now - (lastAction.timestamp || now);
        
        if (timeSinceFirstAttempt < RATE_LIMIT_CONFIG.SEND_TREBOVANJE.timeWindow) {
            return {
                allowed: false,
                message: 'Previše pokušaja slanja u kratkom vremenu. Molimo sačekajte.'
            };
        } else {
            // Resetuje brojač ako je prošao vremenski prozor
            lastAction.count = 0;
        }
    }

    return { allowed: true };
}

/**
 * Beleži pokušaj slanja trebovanja
 * @param {Array} cart - Korpa artikala
 */
function recordSendAttempt(cart) {
    const now = Date.now();
    const cartHash = generateCartHash(cart);

    lastActions.sendTrebovanje = {
        timestamp: now,
        count: lastActions.sendTrebovanje.count + 1,
        lastCartHash: cartHash
    };

    // Resetuje brojač nakon cooldown perioda
    setTimeout(() => {
        lastActions.sendTrebovanje.count = 0;
    }, RATE_LIMIT_CONFIG.SEND_TREBOVANJE.timeWindow);
}

/**
 * Resetuje rate limit (nakon uspešnog slanja)
 */
function resetRateLimit() {
    lastActions.sendTrebovanje = {
        timestamp: Date.now(),
        count: 0,
        lastCartHash: lastActions.sendTrebovanje.lastCartHash
    };
}

/**
 * Proverava da li je korpa prazna
 * @param {Array} cart - Korpa artikala
 * @returns {Object} - { isEmpty: boolean, message: string }
 */
function validateCart(cart) {
    if (!cart || cart.length === 0) {
        return {
            isEmpty: true,
            message: 'Korpa je prazna. Dodajte artikle pre slanja trebovanja.'
        };
    }

    // Proverava da li svi artikli imaju validne količine
    const invalidItems = cart.filter(item => !item.quantity || item.quantity < 1);
    if (invalidItems.length > 0) {
        return {
            isEmpty: false,
            isValid: false,
            message: 'Neki artikli imaju nevažeće količine. Molimo proverite korpu.'
        };
    }

    return { isEmpty: false, isValid: true };
}

/**
 * Debounce funkcija za sprečavanje višestrukih poziva
 * @param {Function} func - Funkcija za izvršavanje
 * @param {number} wait - Vreme čekanja u milisekundama
 * @returns {Function} - Debounced funkcija
 */
function debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle funkcija za ograničavanje učestalosti poziva
 * @param {Function} func - Funkcija za izvršavanje
 * @param {number} limit - Vremenski limit u milisekundama
 * @returns {Function} - Throttled funkcija
 */
function throttle(func, limit = 1000) {
    let inThrottle;
    return function executedFunction(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

