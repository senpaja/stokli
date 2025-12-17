/**
 * CART.JS
 * 
 * Ovaj modul upravlja korpom artikala.
 * Omogućava dodavanje, izmenu i brisanje artikala.
 */

// Korpa artikala - niz objekata sa strukturom:
// { id, name, quantity, section }
let cart = [];
let cartIdCounter = 0;

/**
 * Dodaje artikal u korpu
 * @param {string} name - Naziv artikla
 * @param {number} quantity - Količina
 * @param {string} section - Sekcija ('pice', 'hrana', 'ostalo')
 * @returns {Object} - Dodati artikal
 */
function addToCart(name, quantity, section) {
    // Validacija
    if (!name || !name.trim()) {
        throw new Error('Naziv artikla je obavezan');
    }
    if (!quantity || quantity < 1) {
        throw new Error('Količina mora biti veća od 0');
    }
    if (!section || !['pice', 'hrana', 'ostalo'].includes(section)) {
        throw new Error('Nevažeća sekcija');
    }

    // Proverava da li artikal već postoji u korpi
    const existingItem = cart.find(
        item => item.name.toLowerCase() === name.toLowerCase().trim() && 
                item.section === section
    );

    if (existingItem) {
        // Ako postoji, samo povećava količinu
        existingItem.quantity += quantity;
        return existingItem;
    } else {
        // Ako ne postoji, dodaje novi artikal
        const newItem = {
            id: cartIdCounter++,
            name: name.trim(),
            quantity: quantity,
            section: section
        };
        cart.push(newItem);
        return newItem;
    }
}

/**
 * Uklanja artikal iz korpe
 * @param {number} id - ID artikla
 */
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
}

/**
 * Menja količinu artikla u korpi
 * @param {number} id - ID artikla
 * @param {number} newQuantity - Nova količina
 */
function updateCartQuantity(id, newQuantity) {
    const item = cart.find(item => item.id === id);
    if (item) {
        if (newQuantity <= 0) {
            removeFromCart(id);
        } else {
            item.quantity = newQuantity;
        }
    }
}

/**
 * Vraća sve artikle iz korpe
 * @returns {Array} - Niz artikala
 */
function getCart() {
    return cart;
}

/**
 * Vraća artikle grupisane po sekcijama
 * @returns {Object} - Objekat sa ključevima po sekcijama
 */
function getCartBySections() {
    const grouped = {
        pice: [],
        hrana: [],
        ostalo: []
    };

    cart.forEach(item => {
        if (grouped[item.section]) {
            grouped[item.section].push(item);
        }
    });

    return grouped;
}

/**
 * Proverava da li je korpa prazna
 * @returns {boolean}
 */
function isCartEmpty() {
    return cart.length === 0;
}

/**
 * Prazni korpu
 */
function clearCart() {
    cart = [];
    cartIdCounter = 0;
}

