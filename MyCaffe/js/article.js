/**
 * ARTICLE.JS
 * 
 * Modul za upravljanje artiklima.
 * Omogućava kreiranje, čitanje, izmenu i brisanje artikala.
 * Artikli se čuvaju u localStorage.
 */

// Ključ za localStorage
const ARTICLES_STORAGE_KEY = 'cafe_articles';

/**
 * Vraća sve artikle iz sistema
 * @returns {Array} - Niz artikala
 */
function getAllArticles() {
    try {
        const articlesJson = localStorage.getItem(ARTICLES_STORAGE_KEY);
        return articlesJson ? JSON.parse(articlesJson) : [];
    } catch (error) {
        console.error('Greška pri učitavanju artikala:', error);
        return [];
    }
}

/**
 * Čuva artikle u localStorage
 * @param {Array} articles - Niz artikala
 */
function saveArticles(articles) {
    localStorage.setItem(ARTICLES_STORAGE_KEY, JSON.stringify(articles));
}

/**
 * Generiše jedinstveni ID za artikal
 * @returns {string} - Jedinstveni ID
 */
function generateArticleId() {
    return 'article_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Vraća artikle za određenu sekciju
 * @param {string} section - Sekcija ('pice', 'hrana', 'ostalo')
 * @returns {Array} - Niz artikala u toj sekciji
 */
function getArticlesBySection(section) {
    const allArticles = getAllArticles();
    return allArticles.filter(article => article.section === section);
}

/**
 * Kreira novi artikal
 * @param {string} name - Naziv artikla
 * @param {string} section - Sekcija ('pice', 'hrana', 'ostalo')
 * @returns {Object} - { success: boolean, message: string, article?: Object }
 */
function createArticle(name, section) {
    // Validacija
    if (!name || !name.trim()) {
        return { success: false, message: 'Naziv artikla je obavezan' };
    }

    if (!section || !['pice', 'hrana', 'ostalo'].includes(section)) {
        return { success: false, message: 'Nevažeća sekcija' };
    }

    // Uzima postojeće artikle
    const articles = getAllArticles();

    // Proverava da li artikal već postoji u toj sekciji
    const existingArticle = articles.find(
        a => a.name.toLowerCase() === name.toLowerCase().trim() &&
             a.section === section
    );

    if (existingArticle) {
        return { success: false, message: 'Artikal već postoji u ovoj sekciji' };
    }

    // Kreira novi artikal
    const newArticle = {
        id: generateArticleId(),
        name: name.trim(),
        section: section,
        createdAt: new Date().toISOString()
    };

    articles.push(newArticle);
    saveArticles(articles);

    // Loguje akciju
    if (typeof logAction === 'function' && window.AUDIT_ACTIONS) {
        logAction(AUDIT_ACTIONS.ARTICLE_CREATE, {
            articleId: newArticle.id,
            articleName: newArticle.name,
            section: newArticle.section
        });
    }

    return {
        success: true,
        message: 'Artikal je uspešno dodat',
        article: newArticle
    };
}

/**
 * Ažurira artikal
 * @param {string} articleId - ID artikla
 * @param {Object} updates - Objekat sa izmenama { name?, section? }
 * @returns {Object} - { success: boolean, message: string }
 */
function updateArticle(articleId, updates) {
    // Validacija
    if (!updates || Object.keys(updates).length === 0) {
        return { success: false, message: 'Nema izmena za primenu' };
    }

    if (updates.name !== undefined && !updates.name.trim()) {
        return { success: false, message: 'Naziv artikla ne može biti prazan' };
    }

    if (updates.section !== undefined && !['pice', 'hrana', 'ostalo'].includes(updates.section)) {
        return { success: false, message: 'Nevažeća sekcija' };
    }

    // Uzima postojeće artikle
    const articles = getAllArticles();

    // Pronalazi artikal
    const articleIndex = articles.findIndex(a => a.id === articleId);
    if (articleIndex === -1) {
        return { success: false, message: 'Artikal nije pronađen' };
    }

    const article = articles[articleIndex];

    // Proverava da li novi naziv već postoji u sekciji
    const newName = updates.name ? updates.name.trim() : article.name;
    const newSection = updates.section !== undefined ? updates.section : article.section;

    const existingArticle = articles.find(
        a => a.id !== articleId &&
             a.name.toLowerCase() === newName.toLowerCase() &&
             a.section === newSection
    );

    if (existingArticle) {
        return { success: false, message: 'Artikal sa tim nazivom već postoji u ovoj sekciji' };
    }

    // Ažurira artikal
    if (updates.name !== undefined) {
        articles[articleIndex].name = updates.name.trim();
    }
    if (updates.section !== undefined) {
        articles[articleIndex].section = updates.section;
    }

    saveArticles(articles);

    // Loguje akciju
    if (typeof logAction === 'function' && window.AUDIT_ACTIONS) {
        logAction(AUDIT_ACTIONS.ARTICLE_UPDATE, {
            articleId: articleId,
            updates: updates
        });
    }

    return { success: true, message: 'Artikal je uspešno ažuriran' };
}

/**
 * Briše artikal
 * @param {string} articleId - ID artikla
 * @returns {Object} - { success: boolean, message: string }
 */
function deleteArticle(articleId) {
    // Uzima postojeće artikle
    const articles = getAllArticles();

    // Pronalazi artikal
    const articleIndex = articles.findIndex(a => a.id === articleId);
    if (articleIndex === -1) {
        return { success: false, message: 'Artikal nije pronađen' };
    }

    // Briše artikal
    const deletedArticle = articles[articleIndex];
    articles.splice(articleIndex, 1);
    saveArticles(articles);

    // Loguje akciju
    if (typeof logAction === 'function' && window.AUDIT_ACTIONS) {
        logAction(AUDIT_ACTIONS.ARTICLE_DELETE, {
            articleId: articleId,
            articleName: deletedArticle.name
        });
    }

    return { success: true, message: 'Artikal je uspešno obrisan' };
}

/**
 * Pronalazi artikal po ID-u
 * @param {string} articleId - ID artikla
 * @returns {Object|null} - Artikal ili null
 */
function getArticleById(articleId) {
    const articles = getAllArticles();
    return articles.find(a => a.id === articleId) || null;
}

/**
 * Pronalazi artikal po nazivu i sekciji
 * @param {string} name - Naziv artikla
 * @param {string} section - Sekcija
 * @returns {Object|null} - Artikal ili null
 */
function findArticleByNameAndSection(name, section) {
    const articles = getAllArticles();
    return articles.find(
        a => a.name.toLowerCase() === name.toLowerCase().trim() &&
             a.section === section
    ) || null;
}

