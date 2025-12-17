/**
 * TEMPLATES.JS
 * 
 * Modul za upravljanje šablonima trebovanja.
 * Omogućava kreiranje i korišćenje šablona za brzo popunjavanje korpe.
 */

// Ključ za localStorage
const TEMPLATES_STORAGE_KEY = 'cafe_trebovanje_templates';

/**
 * Vraća sve šablone
 * @returns {Array} - Niz šablona
 */
function getTemplates() {
    try {
        const templatesJson = localStorage.getItem(TEMPLATES_STORAGE_KEY);
        return templatesJson ? JSON.parse(templatesJson) : [];
    } catch (error) {
        console.error('Greška pri učitavanju šablona:', error);
        return [];
    }
}

/**
 * Čuva šablone
 * @param {Array} templates - Niz šablona
 */
function saveTemplates(templates) {
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
}

/**
 * Generiše ID za šablon
 * @returns {string}
 */
function generateTemplateId() {
    return 'tpl_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Kreira novi šablon iz trenutne korpe
 * @param {string} name - Naziv šablona
 * @returns {Object} - { success: boolean, message: string, template?: Object }
 */
function createTemplate(name) {
    if (!name || !name.trim()) {
        return { success: false, message: 'Naziv šablona je obavezan' };
    }

    const cart = getCart();
    if (cart.length === 0) {
        return { success: false, message: 'Korpa je prazna. Dodajte artikle pre kreiranja šablona.' };
    }

    const currentUser = getCurrentUser();
    const templates = getTemplates();

    // Proverava da li šablon sa tim imenom već postoji
    const existingTemplate = templates.find(t => t.name.toLowerCase() === name.toLowerCase().trim());
    if (existingTemplate) {
        return { success: false, message: 'Šablon sa tim imenom već postoji' };
    }

    const template = {
        id: generateTemplateId(),
        name: name.trim(),
        userId: currentUser.id,
        username: currentUser.username,
        createdAt: new Date().toISOString(),
        items: cart.map(item => ({
            name: item.name,
            quantity: item.quantity,
            section: item.section
        }))
    };

    templates.push(template);
    saveTemplates(templates);

    // Loguje akciju
    if (window.AUDIT_ACTIONS) {
        logAction(AUDIT_ACTIONS.TEMPLATE_CREATE, {
            templateId: template.id,
            templateName: template.name
        });
    }

    return { success: true, message: 'Šablon je uspešno kreiran', template: template };
}

/**
 * Učitava šablon u korpu
 * @param {string} templateId - ID šablona
 * @returns {Object} - { success: boolean, message: string }
 */
function loadTemplate(templateId) {
    const templates = getTemplates();
    const template = templates.find(t => t.id === templateId);

    if (!template) {
        return { success: false, message: 'Šablon nije pronađen' };
    }

    // Prazni korpu
    clearCart();

    // Dodaje artikle iz šablona u korpu
    template.items.forEach(item => {
        try {
            addToCart(item.name, item.quantity, item.section);
        } catch (error) {
            console.error('Greška pri dodavanju artikla:', error);
        }
    });

    // Beleži korišćenje šablona u analitiku
    if (typeof trackTemplateUsage === 'function') {
        trackTemplateUsage(template.id, template.name);
    }

    return { success: true, message: `Šablon "${template.name}" je učitano u korpu` };
}

/**
 * Briše šablon
 * @param {string} templateId - ID šablona
 * @returns {Object} - { success: boolean, message: string }
 */
function deleteTemplate(templateId) {
    const templates = getTemplates();
    const index = templates.findIndex(t => t.id === templateId);

    if (index === -1) {
        return { success: false, message: 'Šablon nije pronađen' };
    }

    const template = templates[index];
    templates.splice(index, 1);
    saveTemplates(templates);

    // Loguje akciju
    if (window.AUDIT_ACTIONS) {
        logAction(AUDIT_ACTIONS.TEMPLATE_DELETE, {
            templateId: template.id,
            templateName: template.name
        });
    }

    return { success: true, message: 'Šablon je obrisan' };
}

/**
 * Vraća šablone filtrirane po korisniku
 * @param {string} userId - ID korisnika
 * @returns {Array}
 */
function getTemplatesByUser(userId) {
    const templates = getTemplates();
    return templates.filter(t => t.userId === userId);
}

