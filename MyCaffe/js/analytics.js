/**
 * ANALYTICS.JS
 * 
 * Modul za praćenje operativnih podataka i mini analitiku.
 * Omogućava praćenje aktivnosti bez eksternih servisa.
 */

// Ključ za localStorage
const ANALYTICS_STORAGE_KEY = 'cafe_analytics';

/**
 * Vraća sve analitičke podatke
 * @returns {Object} - Objekat sa analitičkim podacima
 */
function getAnalytics() {
    try {
        const analyticsJson = localStorage.getItem(ANALYTICS_STORAGE_KEY);
        return analyticsJson ? JSON.parse(analyticsJson) : {
            trebovanja: {
                total: 0,
                byUser: {},
                byDate: {},
                byPriority: {
                    HITNO: 0,
                    STANDARD: 0,
                    NISKI: 0
                }
            },
            artikli: {
                mostOrdered: {},
                bySection: {
                    pice: {},
                    hrana: {},
                    ostalo: {}
                }
            },
            templates: {
                usage: {},
                totalUses: 0
            },
            activity: {
                byUser: {},
                byDate: {},
                lastActivity: null
            }
        };
    } catch (error) {
        console.error('Greška pri učitavanju analitike:', error);
        return getDefaultAnalytics();
    }
}

/**
 * Vraća default strukturu analitike
 * @returns {Object}
 */
function getDefaultAnalytics() {
    return {
        trebovanja: {
            total: 0,
            byUser: {},
            byDate: {},
            byPriority: {
                HITNO: 0,
                STANDARD: 0,
                NISKI: 0
            }
        },
        artikli: {
            mostOrdered: {},
            bySection: {
                pice: {},
                hrana: {},
                ostalo: {}
            }
        },
        templates: {
            usage: {},
            totalUses: 0
        },
        activity: {
            byUser: {},
            byDate: {},
            lastActivity: null
        }
    };
}

/**
 * Čuva analitičke podatke
 * @param {Object} analytics - Analitički podaci
 */
function saveAnalytics(analytics) {
    localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(analytics));
}

/**
 * Beleži kreiranje trebovanja
 * @param {Object} trebovanjeData - Podaci trebovanja
 */
function trackTrebovanje(trebovanjeData) {
    const analytics = getAnalytics();
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
        return;
    }

    const userId = currentUser.id;
    const username = currentUser.username;
    const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const priority = trebovanjeData.priority || 'STANDARD';

    // Ukupan broj trebovanja
    analytics.trebovanja.total++;

    // Po korisniku
    if (!analytics.trebovanja.byUser[userId]) {
        analytics.trebovanja.byUser[userId] = {
            username: username,
            count: 0
        };
    }
    analytics.trebovanja.byUser[userId].count++;

    // Po datumu
    if (!analytics.trebovanja.byDate[date]) {
        analytics.trebovanja.byDate[date] = 0;
    }
    analytics.trebovanja.byDate[date]++;

    // Po prioritetu
    if (analytics.trebovanja.byPriority[priority] !== undefined) {
        analytics.trebovanja.byPriority[priority]++;
    }

    // Praćenje artikala
    if (trebovanjeData.items && Array.isArray(trebovanjeData.items)) {
        trebovanjeData.items.forEach(item => {
            const articleName = item.name.toLowerCase();
            const section = item.section;

            // Najčešće naručivani artikli
            if (!analytics.artikli.mostOrdered[articleName]) {
                analytics.artikli.mostOrdered[articleName] = {
                    name: item.name,
                    count: 0,
                    totalQuantity: 0
                };
            }
            analytics.artikli.mostOrdered[articleName].count++;
            analytics.artikli.mostOrdered[articleName].totalQuantity += item.quantity;

            // Po sekcijama
            if (analytics.artikli.bySection[section]) {
                if (!analytics.artikli.bySection[section][articleName]) {
                    analytics.artikli.bySection[section][articleName] = {
                        name: item.name,
                        count: 0,
                        totalQuantity: 0
                    };
                }
                analytics.artikli.bySection[section][articleName].count++;
                analytics.artikli.bySection[section][articleName].totalQuantity += item.quantity;
            }
        });
    }

    // Aktivnost korisnika
    if (!analytics.activity.byUser[userId]) {
        analytics.activity.byUser[userId] = {
            username: username,
            lastActivity: null,
            activityCount: 0
        };
    }
    analytics.activity.byUser[userId].lastActivity = new Date().toISOString();
    analytics.activity.byUser[userId].activityCount++;

    // Aktivnost po datumu
    if (!analytics.activity.byDate[date]) {
        analytics.activity.byDate[date] = 0;
    }
    analytics.activity.byDate[date]++;

    analytics.activity.lastActivity = new Date().toISOString();

    saveAnalytics(analytics);
}

/**
 * Beleži korišćenje šablona
 * @param {string} templateId - ID šablona
 * @param {string} templateName - Naziv šablona
 */
function trackTemplateUsage(templateId, templateName) {
    const analytics = getAnalytics();

    if (!analytics.templates.usage[templateId]) {
        analytics.templates.usage[templateId] = {
            name: templateName,
            count: 0
        };
    }
    analytics.templates.usage[templateId].count++;
    analytics.templates.totalUses++;

    saveAnalytics(analytics);
}

/**
 * Vraća najčešće naručivane artikle
 * @param {number} limit - Maksimalan broj rezultata
 * @returns {Array}
 */
function getMostOrderedArticles(limit = 10) {
    const analytics = getAnalytics();
    const articles = Object.values(analytics.artikli.mostOrdered);

    return articles
        .sort((a, b) => b.count - a.count)
        .slice(0, limit);
}

/**
 * Vraća statistiku po korisnicima
 * @returns {Array}
 */
function getUserStatistics() {
    const analytics = getAnalytics();
    return Object.values(analytics.trebovanja.byUser)
        .sort((a, b) => b.count - a.count);
}

/**
 * Vraća statistiku po datumu za određeni period
 * @param {number} days - Broj dana unazad
 * @returns {Array}
 */
function getDateStatistics(days = 30) {
    const analytics = getAnalytics();
    const dates = [];
    const today = new Date();

    for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        dates.push({
            date: dateStr,
            count: analytics.trebovanja.byDate[dateStr] || 0
        });
    }

    return dates;
}

/**
 * Vraća statistiku po prioritetima
 * @returns {Object}
 */
function getPriorityStatistics() {
    const analytics = getAnalytics();
    return analytics.trebovanja.byPriority;
}

/**
 * Vraća statistiku korišćenja šablona
 * @returns {Array}
 */
function getTemplateStatistics() {
    const analytics = getAnalytics();
    return Object.values(analytics.templates.usage)
        .sort((a, b) => b.count - a.count);
}

/**
 * Vraća ukupnu statistiku
 * @returns {Object}
 */
function getSummaryStatistics() {
    const analytics = getAnalytics();
    
    return {
        totalTrebovanja: analytics.trebovanja.total,
        totalTemplates: Object.keys(analytics.templates.usage).length,
        totalTemplateUses: analytics.templates.totalUses,
        totalUsers: Object.keys(analytics.trebovanja.byUser).length,
        mostActiveUser: getUserStatistics()[0] || null,
        mostOrderedArticle: getMostOrderedArticles(1)[0] || null,
        lastActivity: analytics.activity.lastActivity
    };
}

