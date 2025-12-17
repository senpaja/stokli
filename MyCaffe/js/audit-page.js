/**
 * AUDIT-PAGE.JS
 * 
 * Logika za stranicu audit log-a.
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

    setupFilters();
    renderAuditLog();
    
    // Osvežava kada se promeni jezik
    document.addEventListener('languageChanged', () => {
        setupFilters();
        renderAuditLog();
    });
});

/**
 * Postavlja filtere
 */
function setupFilters() {
    const actionFilter = document.getElementById('action-filter');
    const userFilter = document.getElementById('user-filter');
    const exportBtn = document.getElementById('export-btn');

    // Popunjava filter akcija
    if (actionFilter && window.AUDIT_ACTIONS) {
        Object.values(AUDIT_ACTIONS).forEach(action => {
            const option = document.createElement('option');
            option.value = action;
            option.textContent = getActionDisplayName(action);
            actionFilter.appendChild(option);
        });
    }

    // Event listener-i za filtere
    if (actionFilter) {
        actionFilter.addEventListener('change', renderAuditLog);
    }
    if (userFilter) {
        userFilter.addEventListener('input', renderAuditLog);
    }

    // Export dugme
    if (exportBtn) {
        exportBtn.addEventListener('click', exportAuditLog);
    }
}

/**
 * Renderuje audit log
 */
function renderAuditLog() {
    const container = document.getElementById('audit-container');
    let log = getAuditLog();

    // Filtrira po akciji
    const actionFilter = document.getElementById('action-filter')?.value;
    if (actionFilter && actionFilter !== 'all') {
        log = log.filter(entry => entry.action === actionFilter);
    }

    // Filtrira po korisniku
    const userFilter = document.getElementById('user-filter')?.value.toLowerCase();
    if (userFilter) {
        log = log.filter(entry => 
            entry.username.toLowerCase().includes(userFilter) ||
            entry.userId.toLowerCase().includes(userFilter)
        );
    }

    // Sortira po datumu (najnovije prvo)
    log.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    if (log.length === 0) {
        const message = typeof t === 'function' ? t('nema_log_unosa') : 'Nema log unosa.';
        container.innerHTML = `<p class="empty-message">${message}</p>`;
        return;
    }

    const currentLanguage = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'sr';
    const localeMap = { 'sr': 'sr-RS', 'en': 'en-US', 'de': 'de-DE' };
    const locale = localeMap[currentLanguage] || 'sr-RS';

    let html = '';

    log.forEach(entry => {
        const date = new Date(entry.timestamp);
        const dateStr = date.toLocaleDateString(locale, {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });

        const actionName = getActionDisplayName(entry.action);
        const detailsStr = JSON.stringify(entry.details, null, 2);

        html += `
            <div class="audit-item">
                <div class="audit-header">
                    <div>
                        <div class="audit-action">${escapeHtml(actionName)}</div>
                        <div class="audit-user">
                            ${typeof t === 'function' ? t('korisnik') : 'Korisnik'}: <strong>${escapeHtml(entry.username)}</strong>
                            ${entry.isImpersonating ? `<span class="impersonation-badge">${typeof t === 'function' ? t('impersonation') : 'IMPERSONATION'}</span>` : ''}
                            <span style="color: #999;">(${entry.role})</span>
                        </div>
                    </div>
                    <div class="audit-timestamp">${dateStr}</div>
                </div>
                ${detailsStr !== '{}' ? `
                    <div class="audit-details">${escapeHtml(detailsStr)}</div>
                ` : ''}
            </div>
        `;
    });

    container.innerHTML = html;
}

/**
 * Eksportuje audit log
 */
function exportAuditLog() {
    const log = getAuditLog();
    
    if (log.length === 0) {
        if (typeof showInfo === 'function') {
            showInfo('Nema podataka za export');
        } else {
            alert('Nema podataka za export');
        }
        return;
    }

    // Formatira podatke za CSV
    let csv = 'Datum,Vreme,Korisnik,Uloga,Akcija,Detalji,Impersonation\n';
    
    log.forEach(entry => {
        const date = new Date(entry.timestamp);
        const dateStr = date.toLocaleDateString('sr-RS');
        const timeStr = date.toLocaleTimeString('sr-RS');
        const actionName = getActionDisplayName(entry.action);
        const detailsStr = JSON.stringify(entry.details).replace(/"/g, '""');
        const impersonation = entry.isImpersonating ? 'Da' : 'Ne';
        
        csv += `"${dateStr}","${timeStr}","${entry.username}","${entry.role}","${actionName}","${detailsStr}","${impersonation}"\n`;
    });

    // Kreira download link
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `audit_log_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (typeof showSuccess === 'function') {
        showSuccess('Audit log je eksportovan');
    }
}

/**
 * Escape HTML karaktera
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

