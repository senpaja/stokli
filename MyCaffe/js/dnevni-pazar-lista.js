/**
 * DNEVNI-PAZAR-LISTA.JS
 * 
 * Admin view za listu svih pazara sa filterima
 */

let currentFilters = {
    datum: '',
    smena: '',
    zaposleni: '',
    status: ''
};

/**
 * Inicijalizacija
 */
function initPazariLista() {
    if (!requireAuth()) {
        return;
    }

    if (!requireAdmin()) {
        if (typeof showError === 'function') {
            showError('Nemate dozvolu za pristup ovoj stranici.');
        } else {
            alert('Nemate dozvolu za pristup ovoj stranici.');
        }
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 2000);
        return;
    }

    setupEventListeners();
    loadPazari();
}

/**
 * Postavlja event listenere
 */
function setupEventListeners() {
    document.getElementById('apply-filters-btn')?.addEventListener('click', applyFilters);
    document.getElementById('reset-filters-btn')?.addEventListener('click', resetFilters);
}

/**
 * Primena filtera
 */
function applyFilters() {
    currentFilters = {
        datum: document.getElementById('filter-datum')?.value || '',
        smena: document.getElementById('filter-smena')?.value || '',
        zaposleni: document.getElementById('filter-zaposleni')?.value.toLowerCase() || '',
        status: document.getElementById('filter-status')?.value || ''
    };

    loadPazari();
}

/**
 * Resetuje filtere
 */
function resetFilters() {
    document.getElementById('filter-datum').value = '';
    document.getElementById('filter-smena').value = '';
    document.getElementById('filter-zaposleni').value = '';
    document.getElementById('filter-status').value = '';

    currentFilters = {
        datum: '',
        smena: '',
        zaposleni: '',
        status: ''
    };

    loadPazari();
}

/**
 * Učitava i prikazuje pazare
 */
function loadPazari() {
    const allPazari = getAllPazari();
    const filtered = filterPazari(allPazari);

    // Sortiraj po datumu (najnoviji prvo)
    filtered.sort((a, b) => {
        const dateA = new Date(a.datum);
        const dateB = new Date(b.datum);
        if (dateA.getTime() !== dateB.getTime()) {
            return dateB - dateA;
        }
        // Ako je isti datum, sortiraj po smeni
        const smenaOrder = { 'jutro': 1, 'popodne': 2, 'vece': 3 };
        return (smenaOrder[a.smena] || 0) - (smenaOrder[b.smena] || 0);
    });

    renderPazari(filtered);
    updateStats(filtered.length, allPazari.length);
}

/**
 * Filtrira pazare
 */
function filterPazari(pazari) {
    return pazari.filter(pazar => {
        // Datum filter
        if (currentFilters.datum && pazar.datum !== currentFilters.datum) {
            return false;
        }

        // Smena filter
        if (currentFilters.smena && pazar.smena !== currentFilters.smena) {
            return false;
        }

        // Zaposleni filter
        if (currentFilters.zaposleni && !pazar.zaposleni.toLowerCase().includes(currentFilters.zaposleni)) {
            return false;
        }

        // Status filter
        if (currentFilters.status) {
            if (currentFilters.status === 'otvoren' && pazar.locked) {
                return false;
            }
            if (currentFilters.status === 'zakljucen' && !pazar.locked) {
                return false;
            }
        }

        return true;
    });
}

/**
 * Renderuje pazare
 */
function renderPazari(pazari) {
    const container = document.getElementById('pazari-list');
    if (!container) return;

    if (pazari.length === 0) {
        container.innerHTML = '<p class="empty-message" data-i18n="nema_pazara">Nema pazara za prikaz.</p>';
        return;
    }

    container.innerHTML = pazari.map(pazar => createPazarCard(pazar)).join('');
}

/**
 * Kreira kartu pazara
 */
function createPazarCard(pazar) {
    const dateObj = new Date(pazar.datum);
    const formattedDate = dateObj.toLocaleDateString('sr-RS', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const smenaNames = {
        'jutro': 'Jutro',
        'popodne': 'Popodne',
        'vece': 'Veče'
    };
    const smenaText = smenaNames[pazar.smena] || pazar.smena;

    const statusBadge = pazar.locked 
        ? '<span class="status-badge locked" data-i18n="zakljucen">Zaključen</span>'
        : '<span class="status-badge open" data-i18n="otvoren">Otvoren</span>';

    const razlikaClass = pazar.razlika > 0 ? 'positive' : (pazar.razlika < 0 ? 'negative' : 'zero');
    const razlikaText = pazar.razlika >= 0 ? '(višak)' : '(manjak)';

    return `
        <div class="pazar-card ${pazar.locked ? 'locked' : ''}">
            <div class="pazar-card-header">
                <div class="pazar-card-title">
                    <h3>${formattedDate} - ${smenaText}</h3>
                    ${statusBadge}
                </div>
                <div class="pazar-card-actions">
                    ${!pazar.locked ? `
                        <button class="action-icon-btn edit-btn" onclick="editPazar('${pazar.id}')" title="Izmeni">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                        </button>
                    ` : ''}
                    <button class="action-icon-btn view-btn" onclick="viewPazar('${pazar.id}')" title="Pregled">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="pazar-card-body">
                <div class="pazar-info-grid">
                    <div class="info-item">
                        <span class="info-label" data-i18n="zaposleni">Zaposleni:</span>
                        <span class="info-value">${pazar.zaposleni}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label" data-i18n="gotovina">Gotovina:</span>
                        <span class="info-value">${formatCurrency(pazar.gotovina)}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label" data-i18n="kartice">Kartice:</span>
                        <span class="info-value">${formatCurrency(pazar.kartice)}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label" data-i18n="ukupno">Ukupno:</span>
                        <span class="info-value highlight">${formatCurrency(pazar.ukupno)}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label" data-i18n="razlika">Razlika:</span>
                        <span class="info-value ${razlikaClass}">${formatCurrency(Math.abs(pazar.razlika))} ${razlikaText}</span>
                    </div>
                </div>
            </div>
            <div class="pazar-card-footer">
                <small class="pazar-meta">
                    ${pazar.locked ? `Zaključen: ${formatDateTime(pazar.lockedAt)}` : `Poslednja izmena: ${formatDateTime(pazar.updatedAt)}`}
                </small>
            </div>
        </div>
    `;
}

/**
 * Uređuje pazar
 */
function editPazar(id) {
    const pazar = getPazarById(id);
    if (!pazar) {
        showError('Pazar nije pronađen.');
        return;
    }

    if (pazar.locked) {
        showError('Zaključen pazar se ne može menjati.');
        return;
    }

    // Preusmeri na stranicu za unos sa učitanim podacima
    window.location.href = `dnevni-pazar.html?edit=${id}`;
}

/**
 * Pregleda pazar
 */
function viewPazar(id) {
    const pazar = getPazarById(id);
    if (!pazar) {
        showError('Pazar nije pronađen.');
        return;
    }

    // Generiši izveštaj i prikaži
    const report = generatePazarReport(pazar);
    
    // Kreiraj modal ili prikaži u novom prozoru
    showPazarModal(pazar, report);
}

/**
 * Generiše izveštaj za pazar
 */
function generatePazarReport(pazar) {
    const dateObj = new Date(pazar.datum);
    const formattedDate = dateObj.toLocaleDateString('sr-RS', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const smenaNames = {
        'jutro': 'Jutro',
        'popodne': 'Popodne',
        'vece': 'Veče'
    };
    const smenaText = smenaNames[pazar.smena] || pazar.smena;

    const razlikaText = pazar.razlika >= 0 ? '(višak)' : '(manjak)';

    return `════════════════════════════════════
DNEVNI PAZAR
════════════════════════════════════

Datum: ${formattedDate}
Smena: ${smenaText}
Zaposleni: ${pazar.zaposleni}

────────────────────────────────────
IZNOSI PAZARA
────────────────────────────────────

Gotovina: ${formatCurrency(pazar.gotovina)}
Kartice: ${formatCurrency(pazar.kartice)}
────────────────────────────────────
UKUPNO: ${formatCurrency(pazar.ukupno)}

────────────────────────────────────
STANJE KASE
────────────────────────────────────

Početno stanje: ${formatCurrency(pazar.pocetnoStanje)}
Stvarno stanje: ${formatCurrency(pazar.stvarnoStanje)}
────────────────────────────────────
Očekivano: ${formatCurrency(pazar.pocetnoStanje + pazar.gotovina)}
Razlika: ${formatCurrency(Math.abs(pazar.razlika))} ${razlikaText}

────────────────────────────────────

Izveštaj generisan putem internog sistema Stockly
`;
}

/**
 * Prikazuje modal sa detaljima pazara
 */
function showPazarModal(pazar, report) {
    // Kreiraj modal
    const modal = document.createElement('div');
    modal.className = 'pazar-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>Pregled Pazara</h2>
                <button class="modal-close" onclick="this.closest('.pazar-modal').remove()">×</button>
            </div>
            <div class="modal-body">
                <div class="report-preview-content">${report.replace(/\n/g, '<br>')}</div>
            </div>
            <div class="modal-footer">
                <button class="action-btn copy-btn" onclick="copyPazarReport('${pazar.id}')">
                    <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                    </svg>
                    <span>Kopiraj</span>
                </button>
                <button class="action-btn whatsapp-btn" onclick="sendPazarWhatsApp('${pazar.id}')">
                    <svg class="btn-icon" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                    </svg>
                    <span>WhatsApp</span>
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

/**
 * Kopira izveštaj pazara
 */
function copyPazarReport(id) {
    const pazar = getPazarById(id);
    if (!pazar) return;

    const report = generatePazarReport(pazar);
    navigator.clipboard.writeText(report).then(() => {
        showSuccess('Izveštaj je kopiran.');
    });
}

/**
 * Šalje izveštaj preko WhatsApp-a
 */
function sendPazarWhatsApp(id) {
    const pazar = getPazarById(id);
    if (!pazar) return;

    const report = generatePazarReport(pazar);
    const encodedReport = encodeURIComponent(report);
    const whatsappUrl = `https://wa.me/?text=${encodedReport}`;
    window.open(whatsappUrl, '_blank');
}

/**
 * Ažurira statistiku
 */
function updateStats(filtered, total) {
    const countElement = document.getElementById('total-count');
    if (countElement) {
        countElement.textContent = filtered;
        if (filtered !== total) {
            countElement.parentElement.innerHTML = `
                <span data-i18n="prikazano">Prikazano: <strong>${filtered}</strong></span>
                <span style="margin-left: var(--spacing-md); color: var(--color-text-tertiary);" data-i18n="ukupno_pazara">Ukupno: ${total}</span>
            `;
        }
    }
}

/**
 * Formatira valutu
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('sr-RS', {
        style: 'currency',
        currency: 'RSD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

/**
 * Formatira datum i vreme
 */
function formatDateTime(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleString('sr-RS', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Inicijalizacija
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPazariLista);
} else {
    initPazariLista();
}
