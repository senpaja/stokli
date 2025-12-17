/**
 * ANALYTICS-PAGE.JS
 * 
 * Logika za stranicu analitike.
 * Prikazuje operativne podatke i statistiku.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Proverava autentifikaciju i admin prava
    if (!requireAuth()) {
        return;
    }

    if (!requireAdmin()) {
        const message = typeof t === 'function' ? t('nemate_dozvolu') : 'Nemate dozvolu za pristup ovoj stranici.';
        if (typeof showError === 'function') {
            showError(message);
        } else {
            alert(message);
        }
        window.location.href = 'dashboard.html';
        return;
    }

    renderAnalytics();
    
    // Osvežava kada se promeni jezik
    document.addEventListener('languageChanged', () => {
        renderAnalytics();
    });
});

/**
 * Renderuje sve analitičke podatke
 */
function renderAnalytics() {
    renderSummary();
    renderUserStatistics();
    renderArticleStatistics();
    renderPriorityStatistics();
    renderTemplateStatistics();
    renderDateStatistics();
}

/**
 * Renderuje summary kartice
 */
function renderSummary() {
    const summary = getSummaryStatistics();

    document.getElementById('total-trebovanja').textContent = summary.totalTrebovanja;
    document.getElementById('total-users').textContent = summary.totalUsers;
    document.getElementById('total-templates').textContent = summary.totalTemplates;
    document.getElementById('template-uses').textContent = summary.totalTemplateUses;
}

/**
 * Renderuje statistiku po korisnicima
 */
function renderUserStatistics() {
    const container = document.getElementById('users-stats');
    const stats = getUserStatistics();

    if (stats.length === 0) {
        container.innerHTML = '<p class="empty-message">Nema podataka o korisnicima.</p>';
        return;
    }

    const maxCount = stats[0]?.count || 1;
    let html = '';

    stats.forEach((user, index) => {
        const percentage = (user.count / maxCount) * 100;
        html += `
            <div class="stat-item">
                <div class="stat-item-name">
                    ${index + 1}. ${escapeHtml(user.username)}
                </div>
                <div class="stat-item-bar">
                    <div class="stat-item-bar-fill" style="width: ${percentage}%"></div>
                </div>
                <div class="stat-item-value">${user.count}</div>
            </div>
        `;
    });

    container.innerHTML = html;
}

/**
 * Renderuje statistiku artikala
 */
function renderArticleStatistics() {
    const container = document.getElementById('articles-stats');
    const articles = getMostOrderedArticles(10);

    if (articles.length === 0) {
        const message = typeof t === 'function' ? t('nema_podataka_o_artiklima') : 'Nema podataka o artiklima.';
        container.innerHTML = `<p class="empty-message">${message}</p>`;
        return;
    }

    const maxCount = articles[0]?.count || 1;
    let html = '';

    articles.forEach((article, index) => {
        const percentage = (article.count / maxCount) * 100;
        html += `
            <div class="stat-item">
                <div class="stat-item-name">
                    ${index + 1}. ${escapeHtml(article.name)}
                    <span style="font-size: 11px; color: #999; margin-left: 8px;">
                        (${typeof t === 'function' ? t('ukupno') : 'ukupno'}: ${article.totalQuantity})
                    </span>
                </div>
                <div class="stat-item-bar">
                    <div class="stat-item-bar-fill" style="width: ${percentage}%"></div>
                </div>
                <div class="stat-item-value">${article.count}x</div>
            </div>
        `;
    });

    container.innerHTML = html;
}

/**
 * Renderuje statistiku po prioritetima
 */
function renderPriorityStatistics() {
    const container = document.getElementById('priority-stats');
    const stats = getPriorityStatistics();

    const priorityNames = {
        'HITNO': typeof t === 'function' ? t('hitno') : 'HITNO',
        'STANDARD': typeof t === 'function' ? t('standard') : 'Standard',
        'NISKI': typeof t === 'function' ? t('niski_prioritet') : 'Niski prioritet'
    };

    let html = '';

    Object.keys(stats).forEach(priority => {
        html += `
            <div class="priority-stat-card ${priority}">
                <div class="priority-stat-value">${stats[priority]}</div>
                <div class="priority-stat-label">${priorityNames[priority] || priority}</div>
            </div>
        `;
    });

    container.innerHTML = html;
}

/**
 * Renderuje statistiku korišćenja šablona
 */
function renderTemplateStatistics() {
    const container = document.getElementById('templates-stats');
    const templates = getTemplateStatistics();

    if (templates.length === 0) {
        container.innerHTML = '<p class="empty-message">Nema podataka o šablonima.</p>';
        return;
    }

    const maxCount = templates[0]?.count || 1;
    let html = '';

    templates.forEach((template, index) => {
        const percentage = (template.count / maxCount) * 100;
        html += `
            <div class="stat-item">
                <div class="stat-item-name">
                    ${index + 1}. ${escapeHtml(template.name)}
                </div>
                <div class="stat-item-bar">
                    <div class="stat-item-bar-fill" style="width: ${percentage}%"></div>
                </div>
                <div class="stat-item-value">${template.count}x</div>
            </div>
        `;
    });

    container.innerHTML = html;
}

/**
 * Renderuje statistiku aktivnosti po datumu
 */
function renderDateStatistics() {
    const container = document.getElementById('date-stats');
    const dates = getDateStatistics(30);

    if (dates.length === 0) {
        const message = typeof t === 'function' ? t('nema_podataka_o_aktivnosti') : 'Nema podataka o aktivnosti.';
        container.innerHTML = `<p class="empty-message">${message}</p>`;
        return;
    }

    const currentLanguage = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'sr';
    const localeMap = { 'sr': 'sr-RS', 'en': 'en-US', 'de': 'de-DE' };
    const locale = localeMap[currentLanguage] || 'sr-RS';

    const maxCount = Math.max(...dates.map(d => d.count), 1);
    let html = '';

    dates.forEach(date => {
        const percentage = (date.count / maxCount) * 100;
        const dateObj = new Date(date.date);
        const dateStr = dateObj.toLocaleDateString(locale, {
            day: '2-digit',
            month: '2-digit'
        });

        html += `
            <div class="date-stat-item">
                <div class="date-stat-date">${dateStr}</div>
                <div class="date-stat-bar">
                    <div class="date-stat-bar-fill" style="width: ${percentage}%">
                        ${date.count > 0 ? date.count : ''}
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

/**
 * Escape HTML karaktera
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

