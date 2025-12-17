/**
 * DATA.JS
 * 
 * Ovaj fajl omogućava pristup artiklima po sekcijama.
 * Koristi dinamičke artikle iz article.js modula.
 * 
 * Napomena: Ovaj fajl sada koristi article.js modul za dinamičke artikle.
 * Fiksni podaci su uklonjeni u korist dinamičkog sistema.
 */

/**
 * Vraća listu artikala za određenu sekciju
 * @param {string} section - Naziv sekcije ('pice', 'hrana', 'ostalo')
 * @returns {Array} - Niz naziva artikala (stringovi)
 */
function getArticlesBySection(section) {
    // Koristi article.js modul za dinamičke artikle
    // Uzima sve artikle i filtrira po sekciji
    const allArticles = getAllArticles();
    const sectionArticles = allArticles.filter(article => article.section === section);
    
    // Vraća samo nazive artikala (za kompatibilnost sa postojećim kodom)
    return sectionArticles.map(article => article.name);
}

/**
 * Vraća prikazni naziv sekcije
 * @param {string} section - Interni naziv sekcije
 * @returns {string} - Prikazni naziv
 */
function getSectionDisplayName(section) {
    // Koristi prevode ako su dostupni
    if (typeof t === 'function') {
        const key = section === 'pice' ? 'pice_velika' : (section === 'hrana' ? 'hrana_velika' : 'ostalo_velika');
        return t(key) || section.toUpperCase();
    }
    
    // Fallback na hardkodovane vrednosti
    const names = {
        pice: 'PIĆE',
        hrana: 'HRANA',
        ostalo: 'OSTALO'
    };
    return names[section] || section.toUpperCase();
}

