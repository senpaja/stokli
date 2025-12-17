/**
 * HISTORY-PAGE.JS
 * 
 * Logika za stranicu istorije trebovanja.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Proverava autentifikaciju
    if (!requireAuth()) {
        return;
    }

    renderHistory();
    
    // Osvežava kada se promeni jezik
    document.addEventListener('languageChanged', () => {
        renderHistory();
    });
});

/**
 * Renderuje istoriju trebovanja
 */
function renderHistory() {
    const container = document.getElementById('history-container');
    const history = getTrebovanjeHistory();
    const currentUser = getCurrentUser();

    // Filtrira po korisniku (ako nije admin)
    let filteredHistory = history;
    if (currentUser && currentUser.role !== 'admin') {
        filteredHistory = getTrebovanjeByUser(currentUser.id);
    }

    if (filteredHistory.length === 0) {
        const message = typeof t === 'function' ? t('nema_sacuvanih_trebovanja') : 'Nema sačuvanih trebovanja.';
        container.innerHTML = `<p class="empty-message">${message}</p>`;
        return;
    }

    // Sortira po datumu (najnovije prvo)
    filteredHistory.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    const currentLanguage = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'sr';
    const localeMap = { 'sr': 'sr-RS', 'en': 'en-US', 'de': 'de-DE' };
    const locale = localeMap[currentLanguage] || 'sr-RS';

    let html = '';

    filteredHistory.forEach(trebovanje => {
        const date = new Date(trebovanje.timestamp);
        const dateStr = date.toLocaleDateString(locale, {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const priorityColor = getPriorityColor(trebovanje.priority || 'STANDARD');
        const priorityName = getPriorityDisplayName(trebovanje.priority || 'STANDARD');

        html += `
            <div class="history-item" data-id="${trebovanje.id}">
                <div class="history-header">
                    <div class="history-info">
                        <div class="history-date">${dateStr}</div>
                        <div class="history-user">${escapeHtml(trebovanje.username)}</div>
                        <div class="history-meta">
                            <span class="meta-item">
                                <span class="priority-badge ${trebovanje.priority || 'STANDARD'}">${priorityName}</span>
                            </span>
                            <span class="meta-item">📦 ${trebovanje.itemCount} ${typeof t === 'function' ? t('artikala') : 'artikala'}</span>
                            ${trebovanje.localName ? `<span class="meta-item">🏢 ${escapeHtml(trebovanje.localName)}</span>` : ''}
                        </div>
                    </div>
                    <div class="history-actions">
                        <button class="history-btn load-btn" data-id="${trebovanje.id}">${typeof t === 'function' ? t('ponovi') : 'Ponovi'}</button>
                        <button class="history-btn delete-btn" data-id="${trebovanje.id}">${typeof t === 'function' ? t('obrisi') : 'Obriši'}</button>
                    </div>
                </div>
                <div class="history-items-preview">
                    ${trebovanje.items.map(item => 
                        `• ${escapeHtml(item.name)} x ${item.quantity}`
                    ).join('<br>')}
                </div>
            </div>
        `;
    });

    container.innerHTML = html;

    // Postavlja event listener-e
    setupHistoryActions();
}

/**
 * Postavlja event listener-e za akcije
 */
function setupHistoryActions() {
    // Dugmići za učitavanje
    document.querySelectorAll('.load-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const trebovanjeId = btn.dataset.id;
            const result = loadTrebovanje(trebovanjeId);

            if (result.success) {
                if (typeof showSuccess === 'function') {
                    showSuccess('Trebovanje je učitano u korpu');
                }
                // Preusmerava na trebovanje stranicu
                window.location.href = 'index.html';
            } else {
                if (typeof showError === 'function') {
                    showError(result.message);
                } else {
                    alert(result.message);
                }
            }
        });
    });

    // Dugmići za brisanje
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const trebovanjeId = btn.dataset.id;
            
            if (confirm('Da li ste sigurni da želite da obrišete ovo trebovanje?')) {
                const result = deleteTrebovanje(trebovanjeId);

                if (result.success) {
                    renderHistory();
                    if (typeof showSuccess === 'function') {
                        showSuccess('Trebovanje je obrisano');
                    }
                } else {
                    if (typeof showError === 'function') {
                        showError(result.message);
                    } else {
                        alert(result.message);
                    }
                }
            }
        });
    });
}

/**
 * Escape HTML karaktera
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

