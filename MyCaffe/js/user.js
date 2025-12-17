/**
 * USER.JS
 * 
 * Modul za upravljanje korisnicima.
 * Omogućava kreiranje, brisanje i izmenu korisnika (samo za admin).
 */

/**
 * Vraća sve korisnike iz sistema
 * @returns {Array} - Niz korisnika (bez lozinki)
 */
function getAllUsers() {
    const users = getStoredUsers();
    
    // Uklanja lozinke iz rezultata
    return users.map(user => ({
        id: user.id,
        username: user.username,
        role: user.role,
        localName: user.localName || '',
        permissions: user.permissions || {},
        createdAt: user.createdAt
    }));
}

/**
 * Kreira novog korisnika
 * @param {string} username - Korisničko ime
 * @param {string} password - Lozinka
 * @param {string} role - Uloga ('admin' ili 'zaposleni')
 * @param {string} localName - Naziv lokala (opciono)
 * @returns {Object} - { success: boolean, message: string, user?: Object }
 */
function createUser(username, password, role = 'zaposleni', localName = '') {
    // Proverava da li je korisnik admin
    if (!requireAdmin()) {
        return { success: false, message: 'Nemate dozvolu za kreiranje korisnika' };
    }

    // Validacija
    if (!username || !username.trim()) {
        return { success: false, message: 'Korisničko ime je obavezno' };
    }

    if (!password || password.length < 4) {
        return { success: false, message: 'Lozinka mora imati najmanje 4 karaktera' };
    }

    if (!['admin', 'zaposleni'].includes(role)) {
        return { success: false, message: 'Nevažeća uloga' };
    }

    // Uzima postojeće korisnike
    const users = getStoredUsers();

    // Proverava da li korisničko ime već postoji
    const existingUser = users.find(
        u => u.username.toLowerCase() === username.toLowerCase().trim()
    );

    if (existingUser) {
        return { success: false, message: 'Korisničko ime već postoji' };
    }

    // Kreira novog korisnika
    const newUser = {
        id: generateUserId(),
        username: username.trim(),
        password: hashPassword(password),
        role: role,
        localName: localName ? localName.trim() : '',
        permissions: {
            can_use_daily_cash: role === 'admin' // Admin automatski ima sve permisije
        },
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);

    return {
        success: true,
        message: 'Korisnik je uspešno kreiran',
        user: {
            id: newUser.id,
            username: newUser.username,
            role: newUser.role,
            localName: newUser.localName
        }
    };
}

/**
 * Briše korisnika
 * @param {string} userId - ID korisnika
 * @returns {Object} - { success: boolean, message: string }
 */
function deleteUser(userId) {
    // Proverava da li je korisnik admin
    if (!requireAdmin()) {
        return { success: false, message: 'Nemate dozvolu za brisanje korisnika' };
    }

    // Ne dozvoljava brisanje samog sebe
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.id === userId) {
        return { success: false, message: 'Ne možete obrisati sopstveni nalog' };
    }

    // Uzima postojeće korisnike
    const users = getStoredUsers();

    // Proverava da li korisnik postoji
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
        return { success: false, message: 'Korisnik nije pronađen' };
    }

    // Briše korisnika
    users.splice(userIndex, 1);
    saveUsers(users);

    return { success: true, message: 'Korisnik je uspešno obrisan' };
}

/**
 * Menja lozinku korisnika
 * @param {string} userId - ID korisnika
 * @param {string} newPassword - Nova lozinka
 * @returns {Object} - { success: boolean, message: string }
 */
function changeUserPassword(userId, newPassword) {
    // Proverava da li je korisnik admin ili menja sopstvenu lozinku
    const currentUser = getCurrentUser();
    if (!currentUser) {
        return { success: false, message: 'Niste prijavljeni' };
    }

    if (currentUser.role !== 'admin' && currentUser.id !== userId) {
        return { success: false, message: 'Nemate dozvolu za izmenu lozinke' };
    }

    // Validacija
    if (!newPassword || newPassword.length < 4) {
        return { success: false, message: 'Lozinka mora imati najmanje 4 karaktera' };
    }

    // Uzima postojeće korisnike
    const users = getStoredUsers();

    // Pronalazi korisnika
    const user = users.find(u => u.id === userId);
    if (!user) {
        return { success: false, message: 'Korisnik nije pronađen' };
    }

    // Menja lozinku
    user.password = hashPassword(newPassword);
    saveUsers(users);

    return { success: true, message: 'Lozinka je uspešno promenjena' };
}

/**
 * Menja naziv lokala korisnika
 * @param {string} userId - ID korisnika
 * @param {string} newLocalName - Novi naziv lokala
 * @returns {Object} - { success: boolean, message: string }
 */
function changeUserLocal(userId, newLocalName) {
    // Proverava da li je korisnik admin
    if (!requireAdmin()) {
        return { success: false, message: 'Nemate dozvolu za izmenu lokala' };
    }

    // Uzima postojeće korisnike
    const users = getStoredUsers();

    // Pronalazi korisnika
    const user = users.find(u => u.id === userId);
    if (!user) {
        return { success: false, message: 'Korisnik nije pronađen' };
    }

    // Menja naziv lokala
    user.localName = newLocalName ? newLocalName.trim() : '';
    saveUsers(users);

    return { success: true, message: 'Naziv lokala je uspešno promenjen' };
}

/**
 * Menja ulogu korisnika
 * @param {string} userId - ID korisnika
 * @param {string} newRole - Nova uloga
 * @returns {Object} - { success: boolean, message: string }
 */
function changeUserRole(userId, newRole) {
    // Proverava da li je korisnik admin
    if (!requireAdmin()) {
        return { success: false, message: 'Nemate dozvolu za izmenu uloga' };
    }

    // Validacija
    if (!['admin', 'zaposleni'].includes(newRole)) {
        return { success: false, message: 'Nevažeća uloga' };
    }

    // Ne dozvoljava promenu sopstvene uloge
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.id === userId) {
        return { success: false, message: 'Ne možete promeniti sopstvenu ulogu' };
    }

    // Uzima postojeće korisnike
    const users = getStoredUsers();

    // Pronalazi korisnika
    const user = users.find(u => u.id === userId);
    if (!user) {
        return { success: false, message: 'Korisnik nije pronađen' };
    }

    // Menja ulogu
    user.role = newRole;
    saveUsers(users);

    return { success: true, message: 'Uloga je uspešno promenjena' };
}

/**
 * Proverava da li korisnik ima određenu permisiju
 * @param {string} userId - ID korisnika
 * @param {string} permission - Naziv permisije
 * @returns {boolean}
 */
function hasPermission(userId, permission) {
    const users = getStoredUsers();
    const user = users.find(u => u.id === userId);
    
    if (!user) {
        return false;
    }
    
    // Admin automatski ima sve permisije
    if (user.role === 'admin') {
        return true;
    }
    
    // Proverava permisiju
    return user.permissions && user.permissions[permission] === true;
}

/**
 * Menja permisiju korisnika
 * @param {string} userId - ID korisnika
 * @param {string} permission - Naziv permisije
 * @param {boolean} value - Vrednost permisije
 * @returns {Object} - { success: boolean, message: string }
 */
function setUserPermission(userId, permission, value) {
    // Proverava da li je korisnik admin
    if (!requireAdmin()) {
        return { success: false, message: 'Nemate dozvolu za izmenu permisija' };
    }

    // Uzima postojeće korisnike
    const users = getStoredUsers();

    // Pronalazi korisnika
    const user = users.find(u => u.id === userId);
    if (!user) {
        return { success: false, message: 'Korisnik nije pronađen' };
    }

    // Admin ne može da menja sopstvene permisije (uvek ima sve)
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.id === userId && currentUser.role === 'admin') {
        return { success: false, message: 'Admin korisnici automatski imaju sve permisije' };
    }

    // Inicijalizuje permissions objekat ako ne postoji
    if (!user.permissions) {
        user.permissions = {};
    }

    // Menja permisiju
    const oldValue = user.permissions[permission] || false;
    user.permissions[permission] = value === true;
    
    saveUsers(users);

    // Audit log
    if (typeof logAuditAction === 'function') {
        // Pokušaj da nađeš prevod, ako ne postoji, formatiraj ključ
        let permissionName = typeof t === 'function' ? t(permission + '_name') : null;
        if (!permissionName) {
            const permissionNames = {
                'can_use_daily_cash': 'Dnevni Pazar'
            };
            permissionName = permissionNames[permission] || permission
                .split('_')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
        }
        logAuditAction(
            'izmena_permisije',
            `Permisija "${permissionName}" ${value ? 'dodeljena' : 'uklonjena'} korisniku ${user.username}`,
            { userId, permission, oldValue, newValue: value }
        );
    }

    return { 
        success: true, 
        message: `Permisija je uspešno ${value ? 'dodeljena' : 'uklonjena'}` 
    };
}

/**
 * Vraća sve dostupne permisije
 * @returns {Array} - Niz objekata sa informacijama o permisijama
 */
function getAvailablePermissions() {
    return [
        {
            key: 'can_use_daily_cash',
            name: 'Dnevni Pazar',
            description: 'Dozvoljava pristup modulu za unos dnevnog pazara'
        }
    ];
}

