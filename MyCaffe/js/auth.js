/**
 * AUTH.JS
 * 
 * Modul za autentifikaciju i upravljanje sesijom.
 * Omogućava login, logout i proveru autentifikovanog korisnika.
 */

// Ključevi za localStorage
const STORAGE_KEYS = {
    SESSION: 'cafe_session',
    USERS: 'cafe_users',
    ORIGINAL_SESSION: 'cafe_original_session' // Za impersonation
};

// Vreme trajanja sesije (24 sata u milisekundama)
const SESSION_DURATION = 24 * 60 * 60 * 1000;

/**
 * Inicijalizuje sistem korisnika sa default admin nalogom
 * Poziva se samo jednom pri prvom pokretanju aplikacije
 */
function initializeAuth() {
    // Proverava da li već postoje korisnici
    const existingUsers = getStoredUsers();
    
    if (existingUsers.length === 0) {
        // Kreira default admin korisnika
        // Username: admin, Password: admin123
        const defaultAdmin = {
            id: generateUserId(),
            username: 'admin',
            password: hashPassword('admin123'), // U produkciji koristiti jače hash-ovanje
            role: 'admin',
            permissions: {
                can_use_daily_cash: true // Admin automatski ima sve permisije
            },
            createdAt: new Date().toISOString()
        };
        
        const users = [defaultAdmin];
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } else {
        // Migracija: dodaje permissions objekat postojećim korisnicima koji ga nemaju
        let needsUpdate = false;
        existingUsers.forEach(user => {
            if (!user.permissions) {
                user.permissions = {
                    can_use_daily_cash: user.role === 'admin' // Admin automatski ima sve permisije
                };
                needsUpdate = true;
            }
        });
        
        if (needsUpdate) {
            saveUsers(existingUsers);
        }
    }
}

/**
 * Generiše jedinstveni ID za korisnika
 * @returns {string} - Jedinstveni ID
 */
function generateUserId() {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Hash-uje lozinku (jednostavna implementacija)
 * U produkciji koristiti bcrypt ili slično
 * @param {string} password - Lozinka
 * @returns {string} - Hash-ovana lozinka
 */
function hashPassword(password) {
    // Jednostavna hash funkcija - u produkciji koristiti bcrypt
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return hash.toString();
}

/**
 * Vraća sve korisnike iz localStorage
 * @returns {Array} - Niz korisnika
 */
function getStoredUsers() {
    try {
        const usersJson = localStorage.getItem(STORAGE_KEYS.USERS);
        return usersJson ? JSON.parse(usersJson) : [];
    } catch (error) {
        console.error('Greška pri učitavanju korisnika:', error);
        return [];
    }
}

/**
 * Čuva korisnike u localStorage
 * @param {Array} users - Niz korisnika
 */
function saveUsers(users) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

/**
 * Proverava da li postoji aktivna sesija
 * @returns {boolean} - True ako postoji validna sesija
 */
function isAuthenticated() {
    try {
        const sessionJson = localStorage.getItem(STORAGE_KEYS.SESSION);
        if (!sessionJson) {
            return false;
        }
        
        const session = JSON.parse(sessionJson);
        
        // Proverava da li je sesija istekla
        const now = new Date().getTime();
        if (now > session.expiresAt) {
            // Sesija je istekla
            logout();
            return false;
        }
        
        return true;
    } catch (error) {
        console.error('Greška pri proveri sesije:', error);
        return false;
    }
}

/**
 * Vraća trenutno ulogovanog korisnika
 * @returns {Object|null} - Korisnik ili null ako nije ulogovan
 */
function getCurrentUser() {
    if (!isAuthenticated()) {
        return null;
    }
    
    try {
        const sessionJson = localStorage.getItem(STORAGE_KEYS.SESSION);
        const session = JSON.parse(sessionJson);
        
        // Uzima informacije o korisniku iz sesije
        // Ako nema localName u sesiji, uzima iz korisničkog profila
        let userInfo = {
            id: session.userId,
            username: session.username,
            role: session.role,
            isImpersonating: session.isImpersonating || false
        };

        // Uzima dodatne informacije iz korisničkog profila
        const users = getStoredUsers();
        const user = users.find(u => u.id === session.userId);
        if (user) {
            if (!session.localName && user.localName) {
                userInfo.localName = user.localName;
            } else if (session.localName) {
                userInfo.localName = session.localName;
            }
            
            // Uzima permisije iz korisničkog profila
            // Admin automatski ima sve permisije
            if (userInfo.role === 'admin') {
                userInfo.permissions = {
                    can_use_daily_cash: true
                };
            } else {
                userInfo.permissions = user.permissions || {
                    can_use_daily_cash: false
                };
            }
        } else {
            // Fallback ako korisnik nije pronađen
            userInfo.permissions = {
                can_use_daily_cash: userInfo.role === 'admin'
            };
        }

        return userInfo;
    } catch (error) {
        console.error('Greška pri učitavanju korisnika:', error);
        return null;
    }
}

/**
 * Proverava da li je trenutni korisnik admin
 * @returns {boolean}
 */
function isAdmin() {
    const user = getCurrentUser();
    return user && user.role === 'admin';
}

/**
 * Loguje korisnika u sistem
 * @param {string} username - Korisničko ime
 * @param {string} password - Lozinka
 * @returns {Object} - { success: boolean, message: string, user?: Object }
 */
function login(username, password) {
    // Validacija
    if (!username || !username.trim()) {
        return { success: false, message: 'Korisničko ime je obavezno' };
    }
    
    if (!password) {
        return { success: false, message: 'Lozinka je obavezna' };
    }
    
    // Uzima korisnike iz storage-a
    const users = getStoredUsers();
    
    // Traži korisnika
    const hashedPassword = hashPassword(password);
    const user = users.find(
        u => u.username.toLowerCase() === username.toLowerCase().trim() &&
             u.password === hashedPassword
    );
    
    if (!user) {
        return { success: false, message: 'Pogrešno korisničko ime ili lozinka' };
    }
    
    // Kreira sesiju
    const now = new Date().getTime();
    const session = {
        userId: user.id,
        username: user.username,
        role: user.role,
        localName: user.localName || '',
        createdAt: now,
        expiresAt: now + SESSION_DURATION
    };
    
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    
    // Loguje login akciju
    if (typeof logAction === 'function' && window.AUDIT_ACTIONS) {
        logAction(AUDIT_ACTIONS.LOGIN, {
            username: user.username,
            role: user.role
        });
    }
    
    return {
        success: true,
        message: 'Uspešno ste se prijavili',
        user: {
            id: user.id,
            username: user.username,
            role: user.role
        }
    };
}

/**
 * Loguje korisnika iz sistema
 */
function logout() {
    // Loguje logout akciju pre nego što se sesija obriše
    if (typeof logAction === 'function' && window.AUDIT_ACTIONS) {
        const currentUser = getCurrentUser();
        if (currentUser) {
            logAction(AUDIT_ACTIONS.LOGOUT, {
                username: currentUser.username
            });
        }
    }

    // Ako je u impersonation režimu, vraća se na original sesiju
    if (isImpersonating()) {
        stopImpersonation();
    } else {
        localStorage.removeItem(STORAGE_KEYS.SESSION);
        localStorage.removeItem(STORAGE_KEYS.ORIGINAL_SESSION);
    }
}

/**
 * Proverava da li je admin trenutno u impersonation režimu
 * @returns {boolean}
 */
function isImpersonating() {
    try {
        const sessionJson = localStorage.getItem(STORAGE_KEYS.SESSION);
        if (!sessionJson) {
            return false;
        }
        const session = JSON.parse(sessionJson);
        return session.isImpersonating === true;
    } catch (error) {
        return false;
    }
}

/**
 * Vraća original admin sesiju (kada je u impersonation režimu)
 * @returns {Object|null}
 */
function getOriginalSession() {
    try {
        const originalSessionJson = localStorage.getItem(STORAGE_KEYS.ORIGINAL_SESSION);
        return originalSessionJson ? JSON.parse(originalSessionJson) : null;
    } catch (error) {
        return null;
    }
}

/**
 * Admin ulazi u nalog zaposlenog (impersonation)
 * @param {string} targetUserId - ID korisnika čiji nalog se preuzima
 * @returns {Object} - { success: boolean, message: string }
 */
function startImpersonation(targetUserId) {
    // Proverava da li je korisnik admin
    if (!isAdmin()) {
        return { success: false, message: 'Samo admin može da koristi impersonation' };
    }

    // Proverava da li već postoji impersonation
    if (isImpersonating()) {
        return { success: false, message: 'Već ste u impersonation režimu' };
    }

    // Uzima korisnike
    const users = getStoredUsers();
    const targetUser = users.find(u => u.id === targetUserId);

    if (!targetUser) {
        return { success: false, message: 'Korisnik nije pronađen' };
    }

    // Ne dozvoljava impersonation admin naloga
    if (targetUser.role === 'admin') {
        return { success: false, message: 'Ne možete ući u admin nalog' };
    }

    // Čuva original admin sesiju
    const currentSessionJson = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (currentSessionJson) {
        localStorage.setItem(STORAGE_KEYS.ORIGINAL_SESSION, currentSessionJson);
    }

    // Kreira novu sesiju za target korisnika
    const now = new Date().getTime();
    const impersonationSession = {
        userId: targetUser.id,
        username: targetUser.username,
        role: targetUser.role,
        localName: targetUser.localName || '',
        isImpersonating: true,
        originalAdminId: getCurrentUser().id,
        createdAt: now,
        expiresAt: now + SESSION_DURATION
    };

    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(impersonationSession));

    // Loguje impersonation akciju
    if (typeof logAction === 'function' && window.AUDIT_ACTIONS) {
        logAction(AUDIT_ACTIONS.IMPERSONATION_START, {
            targetUserId: targetUser.id,
            targetUsername: targetUser.username
        });
    }

    return {
        success: true,
        message: `Sada vidite aplikaciju kao ${targetUser.username}`
    };
}

/**
 * Admin se vraća na svoj nalog (prekida impersonation)
 * @returns {Object} - { success: boolean, message: string }
 */
function stopImpersonation() {
    if (!isImpersonating()) {
        return { success: false, message: 'Niste u impersonation režimu' };
    }

    // Loguje prekidanje impersonation-a
    const currentUser = getCurrentUser();
    if (typeof logAction === 'function' && window.AUDIT_ACTIONS && currentUser) {
        logAction(AUDIT_ACTIONS.IMPERSONATION_STOP, {
            targetUsername: currentUser.username
        });
    }

    // Vraća original admin sesiju
    const originalSession = getOriginalSession();
    if (originalSession) {
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(originalSession));
        localStorage.removeItem(STORAGE_KEYS.ORIGINAL_SESSION);
        return { success: true, message: 'Vratili ste se na admin nalog' };
    } else {
        // Ako nema original sesiju, logout
        localStorage.removeItem(STORAGE_KEYS.SESSION);
        localStorage.removeItem(STORAGE_KEYS.ORIGINAL_SESSION);
        return { success: true, message: 'Impersonation prekinut' };
    }
}

/**
 * Proverava da li korisnik ima pristup određenoj stranici
 * Ako nema, preusmerava na login
 */
function requireAuth() {
    if (!isAuthenticated()) {
        // Preusmerava na login stranicu
        if (window.location.pathname !== '/login.html' && 
            !window.location.pathname.endsWith('login.html')) {
            window.location.href = 'login.html';
        }
        return false;
    }
    return true;
}

/**
 * Proverava da li je korisnik admin
 * Ako nije, vraća false
 */
function requireAdmin() {
    if (!isAuthenticated() || !isAdmin()) {
        return false;
    }
    return true;
}

// Inicijalizuje auth sistem pri učitavanju modula
initializeAuth();

