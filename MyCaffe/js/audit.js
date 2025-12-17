/**
 * AUDIT.JS
 * 
 * Modul za beleženje svih bitnih akcija u sistemu.
 * Omogućava praćenje istorije aktivnosti korisnika.
 */

// Ključ za localStorage
const AUDIT_STORAGE_KEY = 'cafe_audit_log';

// Maksimalan broj log unosa (za performanse)
const MAX_AUDIT_ENTRIES = 1000;

// Tipovi akcija
const AUDIT_ACTIONS = {
    LOGIN: 'login',
    LOGOUT: 'logout',
    IMPERSONATION_START: 'impersonation_start',
    IMPERSONATION_STOP: 'impersonation_stop',
    ARTICLE_CREATE: 'article_create',
    ARTICLE_UPDATE: 'article_update',
    ARTICLE_DELETE: 'article_delete',
    TREBOVANJE_SEND: 'trebovanje_send',
    TREBOVANJE_SAVE: 'trebovanje_save',
    USER_CREATE: 'user_create',
    USER_UPDATE: 'user_update',
    USER_DELETE: 'user_delete',
    TEMPLATE_CREATE: 'template_create',
    TEMPLATE_DELETE: 'template_delete'
};

/**
 * Vraća sve audit log unose
 * @returns {Array} - Niz log unosa
 */
function getAuditLog() {
    try {
        const logJson = localStorage.getItem(AUDIT_STORAGE_KEY);
        return logJson ? JSON.parse(logJson) : [];
    } catch (error) {
        console.error('Greška pri učitavanju audit log-a:', error);
        return [];
    }
}

/**
 * Čuva audit log
 * @param {Array} log - Niz log unosa
 */
function saveAuditLog(log) {
    // Ograničava broj unosa za performanse
    if (log.length > MAX_AUDIT_ENTRIES) {
        log = log.slice(-MAX_AUDIT_ENTRIES);
    }
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(log));
}

/**
 * Dodaje novi audit log unos
 * @param {string} action - Tip akcije (iz AUDIT_ACTIONS)
 * @param {Object} details - Dodatni detalji akcije
 * @returns {Object} - Kreirani log unos
 */
function logAction(action, details = {}) {
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
        console.warn('Ne možemo logovati akciju bez ulogovanog korisnika');
        return null;
    }

    const logEntry = {
        id: generateLogId(),
        userId: currentUser.id,
        username: currentUser.username,
        role: currentUser.role,
        action: action,
        timestamp: new Date().toISOString(),
        details: details,
        isImpersonating: isImpersonating() || false
    };

    const log = getAuditLog();
    log.push(logEntry);
    saveAuditLog(log);

    return logEntry;
}

/**
 * Generiše jedinstveni ID za log unos
 * @returns {string}
 */
function generateLogId() {
    return 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Vraća audit log filtriran po korisniku
 * @param {string} userId - ID korisnika
 * @returns {Array}
 */
function getAuditLogByUser(userId) {
    const log = getAuditLog();
    return log.filter(entry => entry.userId === userId);
}

/**
 * Vraća audit log filtriran po akciji
 * @param {string} action - Tip akcije
 * @returns {Array}
 */
function getAuditLogByAction(action) {
    const log = getAuditLog();
    return log.filter(entry => entry.action === action);
}

/**
 * Vraća audit log za određeni vremenski period
 * @param {Date} startDate - Početni datum
 * @param {Date} endDate - Krajnji datum
 * @returns {Array}
 */
function getAuditLogByDateRange(startDate, endDate) {
    const log = getAuditLog();
    return log.filter(entry => {
        const entryDate = new Date(entry.timestamp);
        return entryDate >= startDate && entryDate <= endDate;
    });
}

/**
 * Vraća prikazni naziv akcije
 * @param {string} action - Tip akcije
 * @returns {string}
 */
function getActionDisplayName(action) {
    const names = {
        [AUDIT_ACTIONS.LOGIN]: 'Prijava',
        [AUDIT_ACTIONS.LOGOUT]: 'Odjava',
        [AUDIT_ACTIONS.IMPERSONATION_START]: 'Ulazak u nalog zaposlenog',
        [AUDIT_ACTIONS.IMPERSONATION_STOP]: 'Povratak na admin nalog',
        [AUDIT_ACTIONS.ARTICLE_CREATE]: 'Kreiranje artikla',
        [AUDIT_ACTIONS.ARTICLE_UPDATE]: 'Izmena artikla',
        [AUDIT_ACTIONS.ARTICLE_DELETE]: 'Brisanje artikla',
        [AUDIT_ACTIONS.TREBOVANJE_SEND]: 'Slanje trebovanja',
        [AUDIT_ACTIONS.TREBOVANJE_SAVE]: 'Čuvanje trebovanja',
        [AUDIT_ACTIONS.USER_CREATE]: 'Kreiranje korisnika',
        [AUDIT_ACTIONS.USER_UPDATE]: 'Izmena korisnika',
        [AUDIT_ACTIONS.USER_DELETE]: 'Brisanje korisnika',
        [AUDIT_ACTIONS.TEMPLATE_CREATE]: 'Kreiranje šablona',
        [AUDIT_ACTIONS.TEMPLATE_DELETE]: 'Brisanje šablona',
        // Dnevni pazar akcije
        'kreiranje_pazara': 'Kreiranje pazara',
        'izmena_pazara': 'Izmena pazara',
        'zakljucavanje_pazara': 'Zaključavanje pazara',
        'izmena_permisije': 'Izmena permisije'
    };
    // Ako akcija nije pronađena, formatiraj je (ukloni donje crte i kapitalizuj)
    if (!names[action]) {
        return action
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }
    return names[action];
}

/**
 * Briše starije log unose (za čišćenje)
 * @param {number} daysToKeep - Broj dana za čuvanje
 */
function cleanOldLogs(daysToKeep = 30) {
    const log = getAuditLog();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const filteredLog = log.filter(entry => {
        const entryDate = new Date(entry.timestamp);
        return entryDate >= cutoffDate;
    });

    saveAuditLog(filteredLog);
    return filteredLog.length;
}

// Eksportujemo AUDIT_ACTIONS za korišćenje u drugim modulima
window.AUDIT_ACTIONS = AUDIT_ACTIONS;

