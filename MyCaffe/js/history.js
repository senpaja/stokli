/**
 * HISTORY.JS
 * 
 * Modul za upravljanje istorijom trebovanja.
 * Omogućava čuvanje, pregled i ponavljanje prethodnih trebovanja.
 */

// Ključ za localStorage
const HISTORY_STORAGE_KEY = 'cafe_trebovanje_history';

/**
 * Vraća sve trebovanja iz istorije
 * @returns {Array} - Niz trebovanja
 */
function getTrebovanjeHistory() {
    try {
        const historyJson = localStorage.getItem(HISTORY_STORAGE_KEY);
        return historyJson ? JSON.parse(historyJson) : [];
    } catch (error) {
        console.error('Greška pri učitavanju istorije:', error);
        return [];
    }
}

/**
 * Čuva istoriju trebovanja
 * @param {Array} history - Niz trebovanja
 */
function saveTrebovanjeHistory(history) {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
}

/**
 * Generiše ID za trebovanje
 * @returns {string}
 */
function generateTrebovanjeId() {
    return 'treb_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Čuva trebovanje u istoriju
 * @param {Object} trebovanjeData - Podaci trebovanja
 * @returns {Object} - Sačuvano trebovanje
 */
function saveTrebovanje(trebovanjeData) {
    const currentUser = getCurrentUser();
    const cart = getCart();
    
    if (!currentUser || cart.length === 0) {
        return { success: false, message: 'Nemoguće sačuvati prazno trebovanje' };
    }

    const trebovanje = {
        id: generateTrebovanjeId(),
        userId: currentUser.id,
        username: currentUser.username,
        timestamp: new Date().toISOString(),
        items: cart.map(item => ({
            name: item.name,
            quantity: item.quantity,
            section: item.section
        })),
        itemCount: cart.length,
        priority: trebovanjeData.priority || 'STANDARD',
        localName: trebovanjeData.localName || '',
        message: trebovanjeData.message || ''
    };

    const history = getTrebovanjeHistory();
    history.unshift(trebovanje); // Dodaje na početak
    
    // Ograničava broj unosa (zadnje 100)
    if (history.length > 100) {
        history.splice(100);
    }
    
    saveTrebovanjeHistory(history);
    
    // Loguje akciju
    if (window.AUDIT_ACTIONS) {
        logAction(AUDIT_ACTIONS.TREBOVANJE_SAVE, {
            trebovanjeId: trebovanje.id,
            itemCount: trebovanje.itemCount
        });
    }

    return { success: true, trebovanje: trebovanje };
}

/**
 * Učitava trebovanje iz istorije u korpu
 * @param {string} trebovanjeId - ID trebovanja
 * @returns {Object} - { success: boolean, message: string }
 */
function loadTrebovanje(trebovanjeId) {
    const history = getTrebovanjeHistory();
    const trebovanje = history.find(t => t.id === trebovanjeId);

    if (!trebovanje) {
        return { success: false, message: 'Trebovanje nije pronađeno' };
    }

    // Prazni korpu
    clearCart();

    // Dodaje artikle iz trebovanja u korpu
    trebovanje.items.forEach(item => {
        try {
            addToCart(item.name, item.quantity, item.section);
        } catch (error) {
            console.error('Greška pri dodavanju artikla:', error);
        }
    });

    return { success: true, message: 'Trebovanje je učitano u korpu', trebovanje: trebovanje };
}

/**
 * Briše trebovanje iz istorije
 * @param {string} trebovanjeId - ID trebovanja
 * @returns {Object} - { success: boolean, message: string }
 */
function deleteTrebovanje(trebovanjeId) {
    const history = getTrebovanjeHistory();
    const index = history.findIndex(t => t.id === trebovanjeId);

    if (index === -1) {
        return { success: false, message: 'Trebovanje nije pronađeno' };
    }

    history.splice(index, 1);
    saveTrebovanjeHistory(history);

    return { success: true, message: 'Trebovanje je obrisano' };
}

/**
 * Vraća trebovanja filtrirana po korisniku
 * @param {string} userId - ID korisnika
 * @returns {Array}
 */
function getTrebovanjeByUser(userId) {
    const history = getTrebovanjeHistory();
    return history.filter(t => t.userId === userId);
}

/**
 * Vraća prikazni naziv prioriteta
 * @param {string} priority - Prioritet
 * @returns {string}
 */
function getPriorityDisplayName(priority) {
    const names = {
        'HITNO': 'HITNO',
        'STANDARD': 'Standard',
        'NISKI': 'Niski prioritet'
    };
    return names[priority] || priority;
}

/**
 * Vraća boju za prioritet
 * @param {string} priority - Prioritet
 * @returns {string}
 */
function getPriorityColor(priority) {
    const colors = {
        'HITNO': '#ff4757',
        'STANDARD': '#667eea',
        'NISKI': '#999'
    };
    return colors[priority] || '#999';
}

