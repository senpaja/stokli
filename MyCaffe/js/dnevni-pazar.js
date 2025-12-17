/**
 * DNEVNI-PAZAR.JS
 * 
 * Modul za upravljanje dnevnim pazarom
 * - Unos pazara po datumu i smeni
 * - Automatske kalkulacije
 * - Generisanje izveštaja
 * - Slanje preko WhatsApp/Viber
 */

// Storage key
const PAZAR_STORAGE_KEY = 'cafe_pazari';

// Valute i novčanice/kovanice
const CURRENCY_CONFIG = {
    'sr': {
        currency: 'RSD',
        symbol: 'din',
        bills: [5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5],
        coins: [20, 10, 5, 2, 1]
    },
    'en': {
        currency: 'EUR',
        symbol: '€',
        bills: [500, 200, 100, 50, 20, 10, 5],
        coins: [2, 1, 0.50, 0.20, 0.10, 0.05, 0.02, 0.01]
    },
    'de': {
        currency: 'EUR',
        symbol: '€',
        bills: [500, 200, 100, 50, 20, 10, 5],
        coins: [2, 1, 0.50, 0.20, 0.10, 0.05, 0.02, 0.01]
    }
};

/**
 * Proverava da li korisnik ima permisiju za dnevni pazar
 * @returns {boolean}
 */
function canUseDailyCash() {
    const user = getCurrentUser();
    if (!user) {
        return false;
    }
    
    // Admin automatski ima sve permisije
    if (user.role === 'admin') {
        return true;
    }
    
    // Proverava permisiju
    return user.permissions && user.permissions.can_use_daily_cash === true;
}

/**
 * Inicijalizacija modula
 */
function initDnevniPazar() {
    try {
        if (!requireAuth()) {
            return;
        }

        // Proverava permisiju
        if (!canUseDailyCash()) {
        const errorMsg = typeof t === 'function' ? t('nemate_dozvolu_dnevni_pazar') || 'Nemate dozvolu za pristup modulu Dnevni Pazar.' : 'Nemate dozvolu za pristup modulu Dnevni Pazar.';
        if (typeof showError === 'function') {
            showError(errorMsg);
        } else {
            alert(errorMsg);
        }
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);
            return;
        }
    } catch (error) {
        console.error('Greška pri inicijalizaciji Dnevni Pazar:', error);
        return;
    }

    // Proveri da li je edit mode (URL parametar)
    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('edit');
    
    if (editId) {
        // Edit mode - učitaj postojeći pazar
        const pazar = getPazarById(editId);
        if (pazar) {
            if (pazar.locked) {
                const errorMsg = typeof t === 'function' ? t('zakljucen_pazar_se_ne_moze_menjati') : 'Zaključen pazar se ne može menjati.';
                showError(errorMsg);
                setTimeout(() => {
                    window.location.href = 'dnevni-pazar.html';
                }, 2000);
                return;
            }
            loadPazarData(pazar);
            showStatusBanner('postoji', 'Uređujete postojeći pazar.');
            document.getElementById('lock-pazar-btn').style.display = 'flex';
        } else {
            const errorMsg = typeof t === 'function' ? t('pazar_nije_pronadjen') : 'Pazar nije pronađen.';
            showError(errorMsg);
            setTimeout(() => {
                window.location.href = 'dnevni-pazar.html';
            }, 2000);
            return;
        }
    } else {
        // Novi pazar mode
        // Postavi datum na danas
        const today = new Date().toISOString().split('T')[0];
        const datumInput = document.getElementById('pazar-datum');
        if (datumInput) {
            datumInput.value = today;
        }

        // Automatski popuni zaposlenog
        populateZaposleni();

        // Proveri da li postoji postojeći pazar za danas
        checkExistingPazar();
    }

    // Event listeners
    setupEventListeners();

    // Setup kalkulacije
    setupCalculations();

    // Setup cash breakdown
    setupCashBreakdown();

    // Setup input mode selector
    setupInputModeSelector();
    
    // Osvežava kada se promeni jezik (dodaj samo jednom)
    if (!window._dnevniPazarLanguageListenerAdded) {
        document.addEventListener('languageChanged', () => {
            // Osveži cash breakdown (menja valutu)
            // Ne pozivaj translatePage() ovde jer će to već biti urađeno
            setupCashBreakdown();
        });
        window._dnevniPazarLanguageListenerAdded = true;
    }
}

/**
 * Automatski popunjava zaposlenog iz trenutne sesije
 */
function populateZaposleni() {
    const user = getCurrentUser();
    if (user) {
        const zaposleniInput = document.getElementById('pazar-zaposleni');
        if (zaposleniInput) {
            // Koristi localName ako postoji, inače username
            zaposleniInput.value = user.localName || user.username || '';
        }
    }
}

/**
 * Proverava da li postoji postojeći pazar za izabrani datum i smenu
 */
function checkExistingPazar() {
    const datum = document.getElementById('pazar-datum')?.value;
    const smena = document.getElementById('pazar-smena')?.value;

    if (!datum || !smena) {
        return;
    }

    const existingPazar = getPazarByDateAndSmena(datum, smena);
    
    if (existingPazar) {
        loadPazarData(existingPazar);
        
        // Prikaži status banner
        showStatusBanner(
            existingPazar.locked ? 'zakljucen' : 'postoji',
            existingPazar.locked 
                ? 'Ovaj pazar je zaključen i ne može se menjati.'
                : 'Postojeći pazar je učitan. Možete ga izmeniti.'
        );

        // Disable polja ako je zaključen
        if (existingPazar.locked) {
            disableFormFields();
            document.getElementById('lock-pazar-btn')?.style.setProperty('display', 'none');
        } else {
            document.getElementById('lock-pazar-btn')?.style.setProperty('display', 'flex');
        }
    } else {
        // Novi pazar - resetuj formu
        resetForm();
        hideStatusBanner();
        document.getElementById('lock-pazar-btn')?.style.setProperty('display', 'none');
    }
}

/**
 * Učitava podatke pazara u formu
 */
function loadPazarData(pazar) {
    document.getElementById('pazar-datum').value = pazar.datum;
    document.getElementById('pazar-smena').value = pazar.smena;
    document.getElementById('pazar-zaposleni').value = pazar.zaposleni;
    document.getElementById('pazar-gotovina').value = pazar.gotovina || '';
    document.getElementById('pazar-kartice').value = pazar.kartice || '';
    document.getElementById('pazar-pocetno').value = pazar.pocetnoStanje || '';
    document.getElementById('pazar-stvarno').value = pazar.stvarnoStanje || '';

    // Postavi mode na osnovu cash breakdown podataka
    if (pazar.cashBreakdown && Object.keys(pazar.cashBreakdown.bills).length > 0 || Object.keys(pazar.cashBreakdown.coins).length > 0) {
        // Ima breakdown podatke - koristi breakdown mode
        document.getElementById('mode-breakdown').checked = true;
        document.getElementById('mode-direct').checked = false;
        document.getElementById('direct-input-section').style.display = 'none';
        document.getElementById('breakdown-input-section').style.display = 'block';
        
        // Učitaj cash breakdown
        loadCashBreakdownData(pazar.cashBreakdown);
    } else {
        // Nema breakdown podatke - koristi direktan unos
        document.getElementById('mode-direct').checked = true;
        document.getElementById('mode-breakdown').checked = false;
        document.getElementById('direct-input-section').style.display = 'block';
        document.getElementById('breakdown-input-section').style.display = 'none';
        
        // Popuni direktan unos
        const directInput = document.getElementById('direct-cash-input');
        if (directInput && pazar.gotovina) {
            directInput.value = pazar.gotovina;
        }
    }

    // Osveži kalkulacije
    calculateTotals();
    calculateDifference();
}

/**
 * Prikupi podatke o cash breakdown-u
 */
function getCashBreakdownData() {
    const breakdown = {
        bills: {},
        coins: {}
    };

    // Proveri da li je breakdown mode aktivan
    const breakdownMode = document.getElementById('mode-breakdown')?.checked;
    if (!breakdownMode) {
        // Ako nije breakdown mode, vrati prazan breakdown
        return breakdown;
    }

    document.querySelectorAll('#bills-grid .cash-denomination-input').forEach(input => {
        const denom = input.dataset.denomination;
        const count = parseInt(input.value) || 0;
        if (count > 0) {
            breakdown.bills[denom] = count;
        }
    });

    document.querySelectorAll('#coins-grid .cash-denomination-input').forEach(input => {
        const denom = input.dataset.denomination;
        const count = parseInt(input.value) || 0;
        if (count > 0) {
            breakdown.coins[denom] = count;
        }
    });

    return breakdown;
}

/**
 * Učitava cash breakdown podatke u formu
 */
function loadCashBreakdownData(breakdown) {
    // Učitaj novčanice
    if (breakdown.bills) {
        Object.keys(breakdown.bills).forEach(denom => {
            const input = document.querySelector(`#bills-grid .cash-denomination-input[data-denomination="${denom}"]`);
            if (input) {
                input.value = breakdown.bills[denom];
                updateDenominationTotal(input);
            }
        });
    }

    // Učitaj kovanice
    if (breakdown.coins) {
        Object.keys(breakdown.coins).forEach(denom => {
            const input = document.querySelector(`#coins-grid .cash-denomination-input[data-denomination="${denom}"]`);
            if (input) {
                input.value = breakdown.coins[denom];
                updateDenominationTotal(input);
            }
        });
    }

    calculateCashBreakdown();
}

/**
 * Resetuje formu
 */
function resetForm() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('pazar-datum').value = today;
    document.getElementById('pazar-smena').value = '';
    document.getElementById('pazar-gotovina').value = '';
    document.getElementById('pazar-kartice').value = '';
    document.getElementById('pazar-pocetno').value = '';
    document.getElementById('pazar-stvarno').value = '';
    
    // Resetuj input mode na direktan
    document.getElementById('mode-direct').checked = true;
    document.getElementById('mode-breakdown').checked = false;
    document.getElementById('direct-input-section').style.display = 'block';
    document.getElementById('breakdown-input-section').style.display = 'none';
    document.getElementById('direct-cash-input').value = '';
    
    // Resetuj breakdown inputs
    document.querySelectorAll('.cash-denomination-input').forEach(input => {
        input.value = '0';
        updateDenominationTotal(input);
    });
    
    populateZaposleni();
    calculateTotals();
    calculateDifference();
    calculateCashBreakdown();
}

/**
 * Onemogućava polja forme
 */
function disableFormFields() {
    const fields = [
        'pazar-datum',
        'pazar-smena',
        'pazar-zaposleni',
        'pazar-gotovina',
        'pazar-kartice',
        'pazar-pocetno',
        'pazar-stvarno'
    ];

    fields.forEach(id => {
        const field = document.getElementById(id);
        if (field) {
            field.disabled = true;
            field.style.opacity = '0.6';
            field.style.cursor = 'not-allowed';
        }
    });
}

/**
 * Omogućava polja forme
 */
function enableFormFields() {
    const fields = [
        'pazar-datum',
        'pazar-smena',
        'pazar-zaposleni',
        'pazar-gotovina',
        'pazar-kartice',
        'pazar-pocetno',
        'pazar-stvarno'
    ];

    fields.forEach(id => {
        const field = document.getElementById(id);
        if (field) {
            field.disabled = false;
            field.style.opacity = '1';
            field.style.cursor = 'auto';
        }
    });
}

/**
 * Postavlja event listenere
 */
function setupEventListeners() {
    // Datum i smena promene
    document.getElementById('pazar-datum')?.addEventListener('change', checkExistingPazar);
    document.getElementById('pazar-smena')?.addEventListener('change', checkExistingPazar);

    // Sačuvaj pazar
    document.getElementById('save-pazar-btn')?.addEventListener('click', savePazar);

    // Zaključaj pazar
    document.getElementById('lock-pazar-btn')?.addEventListener('click', lockPazar);

    // Kopiraj izveštaj
    document.getElementById('copy-report-btn')?.addEventListener('click', copyReport);

    // WhatsApp izveštaj
    document.getElementById('whatsapp-report-btn')?.addEventListener('click', sendWhatsAppReport);

    // Viber izveštaj
    document.getElementById('viber-report-btn')?.addEventListener('click', sendViberReport);

    // Zatvori status banner
    document.getElementById('close-status-banner')?.addEventListener('click', hideStatusBanner);

    // Zatvori preview
    document.getElementById('close-preview-btn')?.addEventListener('click', () => {
        document.getElementById('report-preview').style.display = 'none';
    });
}

/**
 * Postavlja input mode selector
 */
function setupInputModeSelector() {
    const modeRadios = document.querySelectorAll('input[name="cash-input-mode"]');
    const directSection = document.getElementById('direct-input-section');
    const breakdownSection = document.getElementById('breakdown-input-section');
    const directInput = document.getElementById('direct-cash-input');
    const gotovinaInput = document.getElementById('pazar-gotovina');

    modeRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            if (radio.value === 'direct') {
                // Prikaži direktan unos, sakrij breakdown
                directSection.style.display = 'block';
                breakdownSection.style.display = 'none';
                
                // Preuzmi vrednost iz gotovine ako postoji
                if (gotovinaInput && gotovinaInput.value) {
                    directInput.value = gotovinaInput.value;
                }
            } else {
                // Prikaži breakdown, sakrij direktan unos
                directSection.style.display = 'none';
                breakdownSection.style.display = 'block';
                
                // Preuzmi vrednost iz direktnog unosa ako postoji
                if (directInput && directInput.value) {
                    gotovinaInput.value = directInput.value;
                    calculateTotals();
                }
            }
        });
    });

    // Event listener za direktan unos
    if (directInput) {
        directInput.addEventListener('input', () => {
            const value = parseFloat(directInput.value) || 0;
            if (gotovinaInput) {
                gotovinaInput.value = value.toFixed(2);
                calculateTotals();
            }
        });
    }
}

/**
 * Postavlja automatske kalkulacije
 */
function setupCalculations() {
    const inputs = [
        'pazar-gotovina',
        'pazar-kartice',
        'pazar-pocetno',
        'pazar-stvarno'
    ];

    inputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', () => {
                if (id === 'pazar-gotovina' || id === 'pazar-kartice') {
                    calculateTotals();
                } else {
                    calculateDifference();
                }
            });
        }
    });
}

/**
 * Računa ukupan pazar
 */
function calculateTotals() {
    const gotovina = parseFloat(document.getElementById('pazar-gotovina')?.value || 0);
    const kartice = parseFloat(document.getElementById('pazar-kartice')?.value || 0);
    const ukupno = gotovina + kartice;

    const ukupnoElement = document.getElementById('pazar-ukupno');
    if (ukupnoElement) {
        ukupnoElement.textContent = formatCurrency(ukupno);
    }

    // Osveži razliku ako su uneta stanja
    calculateDifference();
    
    // Ažurira cash breakdown total ako je ručno uneta gotovina
    const totalCashEl = document.getElementById('total-cash-breakdown');
    if (totalCashEl && gotovina > 0) {
        // Ne menjamo automatski ako je ručno uneto
        // Ali možemo da prikažemo upozorenje ako se razlikuje
    }
}

/**
 * Računa razliku između očekivanog i stvarnog stanja
 */
function calculateDifference() {
    const pocetno = parseFloat(document.getElementById('pazar-pocetno')?.value || 0);
    const gotovina = parseFloat(document.getElementById('pazar-gotovina')?.value || 0);
    const stvarno = parseFloat(document.getElementById('pazar-stvarno')?.value || 0);

    // Očekivano stanje = početno + gotovina
    const ocekivano = pocetno + gotovina;
    const razlika = stvarno - ocekivano;

    const razlikaElement = document.getElementById('pazar-razlika');
    const differenceCard = document.getElementById('difference-card');

    if (razlikaElement && differenceCard) {
        razlikaElement.textContent = formatCurrency(Math.abs(razlika));
        
        // Ukloni stare klase
        razlikaElement.classList.remove('positive', 'negative', 'zero');
        differenceCard.classList.remove('positive', 'negative', 'zero');

        if (razlika > 0) {
            razlikaElement.classList.add('positive');
            differenceCard.classList.add('positive');
        } else if (razlika < 0) {
            razlikaElement.classList.add('negative');
            differenceCard.classList.add('negative');
        } else {
            razlikaElement.classList.add('zero');
            differenceCard.classList.add('zero');
        }
    }
}

/**
 * Validira formu
 */
function validateForm() {
    const datum = document.getElementById('pazar-datum')?.value;
    const smena = document.getElementById('pazar-smena')?.value;
    const zaposleni = document.getElementById('pazar-zaposleni')?.value;
    const gotovina = document.getElementById('pazar-gotovina')?.value;
    const kartice = document.getElementById('pazar-kartice')?.value;
    const pocetno = document.getElementById('pazar-pocetno')?.value;
    const stvarno = document.getElementById('pazar-stvarno')?.value;

    if (!datum || !smena || !zaposleni) {
        showError('Molimo popunite sva obavezna polja.');
        return false;
    }

    if (!gotovina || !kartice || !pocetno || !stvarno) {
        showError('Molimo unesite sve iznose.');
        return false;
    }

    // Proveri da li su brojevi validni
    const numbers = [gotovina, kartice, pocetno, stvarno];
    for (let num of numbers) {
        if (isNaN(parseFloat(num)) || parseFloat(num) < 0) {
            const errorMsg = typeof t === 'function' ? t('svi_iznosi_moraju_biti_validni') : 'Svi iznosi moraju biti validni pozitivni brojevi.';
            showError(errorMsg);
            return false;
        }
    }

    return true;
}

/**
 * Čuva pazar
 */
function savePazar() {
    if (!validateForm()) {
        return;
    }

    const datum = document.getElementById('pazar-datum').value;
    const smena = document.getElementById('pazar-smena').value;

    // Proveri da li postoji zaključen pazar
    const existing = getPazarByDateAndSmena(datum, smena);
    if (existing && existing.locked) {
        const errorMsg = typeof t === 'function' ? t('zakljucen_pazar_se_ne_moze_menjati') : 'Zaključen pazar se ne može menjati.';
        showError(errorMsg);
        return;
    }

    // Prikupi cash breakdown podatke
    const cashBreakdown = getCashBreakdownData();

    const pazar = {
        id: existing ? existing.id : generatePazarId(),
        datum: datum,
        smena: smena,
        zaposleni: document.getElementById('pazar-zaposleni').value,
        gotovina: parseFloat(document.getElementById('pazar-gotovina').value),
        kartice: parseFloat(document.getElementById('pazar-kartice').value),
        ukupno: parseFloat(document.getElementById('pazar-gotovina').value) + 
                parseFloat(document.getElementById('pazar-kartice').value),
        pocetnoStanje: parseFloat(document.getElementById('pazar-pocetno').value),
        stvarnoStanje: parseFloat(document.getElementById('pazar-stvarno').value),
        razlika: calculateRazlika(),
        cashBreakdown: cashBreakdown,
        currency: getCurrentCurrency().currency,
        locked: existing ? existing.locked : false,
        createdAt: existing ? existing.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: existing ? existing.createdBy : getCurrentUser().id,
        updatedBy: getCurrentUser().id
    };

    savePazarToStorage(pazar);

    // Audit log
    if (typeof logAuditAction === 'function') {
        logAuditAction(
            existing ? 'izmena_pazara' : 'kreiranje_pazara',
            `Pazar ${existing ? 'izmenjen' : 'kreiran'}: ${datum} - ${smena}`,
            { pazarId: pazar.id }
        );
    }

    const successMsg = typeof t === 'function' ? (existing ? t('pazar_uspesno_izmenjen') : t('pazar_uspesno_sacuvan')) : (existing ? 'Pazar je uspešno izmenjen.' : 'Pazar je uspešno sačuvan.');
    showSuccess(successMsg);
    
    // Prikaži status banner
    showStatusBanner(
        'sacuvan',
        existing ? 'Pazar je uspešno izmenjen.' : 'Pazar je uspešno sačuvan.'
    );

    // Prikaži lock dugme ako nije zaključen
    if (!pazar.locked) {
        document.getElementById('lock-pazar-btn').style.display = 'flex';
    }
}

/**
 * Računa razliku
 */
function calculateRazlika() {
    const pocetno = parseFloat(document.getElementById('pazar-pocetno').value || 0);
    const gotovina = parseFloat(document.getElementById('pazar-gotovina').value || 0);
    const stvarno = parseFloat(document.getElementById('pazar-stvarno').value || 0);
    return stvarno - (pocetno + gotovina);
}

/**
 * Zaključava pazar
 */
function lockPazar() {
    if (!isAdmin()) {
        showError('Samo admin može zaključati pazar.');
        return;
    }

    const datum = document.getElementById('pazar-datum').value;
    const smena = document.getElementById('pazar-smena').value;

    const existing = getPazarByDateAndSmena(datum, smena);
    if (!existing) {
        const errorMsg = typeof t === 'function' ? t('pazar_mora_biti_sacuvan') : 'Pazar mora biti sačuvan pre zaključavanja.';
        showError(errorMsg);
        return;
    }

    if (existing.locked) {
        const errorMsg = typeof t === 'function' ? t('pazar_je_vec_zakljucen') : 'Pazar je već zaključen.';
        showError(errorMsg);
        return;
    }

    const confirmMsg = typeof t === 'function' ? t('potvrdi_zakljucavanje_pazara') : 'Da li ste sigurni da želite da zaključite ovaj pazar? Zaključan pazar se ne može menjati.';
    if (!confirm(confirmMsg)) {
        return;
    }

    existing.locked = true;
    existing.lockedAt = new Date().toISOString();
    existing.lockedBy = getCurrentUser().id;

    savePazarToStorage(existing);

    // Audit log
    if (typeof logAuditAction === 'function') {
        logAuditAction(
            'zakljucavanje_pazara',
            `Pazar zaključen: ${datum} - ${smena}`,
            { pazarId: existing.id }
        );
    }

    const successMsg = typeof t === 'function' ? t('pazar_uspesno_zakljucen') : 'Pazar je uspešno zaključen.';
    showSuccess(successMsg);
    showStatusBanner('zakljucen', 'Pazar je zaključen i ne može se menjati.');
    disableFormFields();
    document.getElementById('lock-pazar-btn').style.display = 'none';
}

/**
 * Generiše izveštaj
 */
function generateReport() {
    const datum = document.getElementById('pazar-datum').value;
    const smena = document.getElementById('pazar-smena').value;
    const zaposleni = document.getElementById('pazar-zaposleni').value;
    const gotovina = parseFloat(document.getElementById('pazar-gotovina').value || 0);
    const kartice = parseFloat(document.getElementById('pazar-kartice').value || 0);
    const ukupno = gotovina + kartice;
    const pocetno = parseFloat(document.getElementById('pazar-pocetno').value || 0);
    const stvarno = parseFloat(document.getElementById('pazar-stvarno').value || 0);
    const razlika = calculateRazlika();
    const currency = getCurrentCurrency();

    // Formatiraj datum
    const currentLanguage = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'sr';
    const localeMap = {
        'sr': 'sr-RS',
        'en': 'en-US',
        'de': 'de-DE'
    };
    const locale = localeMap[currentLanguage] || 'sr-RS';
    const dateObj = new Date(datum);
    const formattedDate = dateObj.toLocaleDateString(locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    // Formatiraj smenu
    const smenaNames = {
        'sr': { 'jutro': 'Jutro', 'popodne': 'Popodne', 'vece': 'Veče' },
        'en': { 'jutro': 'Morning', 'popodne': 'Afternoon', 'vece': 'Evening' },
        'de': { 'jutro': 'Morgen', 'popodne': 'Nachmittag', 'vece': 'Abend' }
    };
    const smenaText = smenaNames[currentLanguage]?.[smena] || smena;

    // Generiši cash breakdown deo
    let cashBreakdownText = '';
    const cashBreakdown = getCashBreakdownData();
    const hasBreakdown = Object.keys(cashBreakdown.bills).length > 0 || Object.keys(cashBreakdown.coins).length > 0;

    if (hasBreakdown) {
        const breakdownTitle = typeof t === 'function' ? t('raspored_novca').toUpperCase() : 'RASPORED NOVCA';
        const billsLabel = typeof t === 'function' ? t('novcanice') : 'Novčanice';
        const coinsLabel = typeof t === 'function' ? t('kovanice') : 'Kovanice';
        
        cashBreakdownText = `\n────────────────────────────────────\n${breakdownTitle}\n────────────────────────────────────\n\n`;
        
        // Novčanice
        if (Object.keys(cashBreakdown.bills).length > 0) {
            cashBreakdownText += `${billsLabel}:\n`;
            Object.keys(cashBreakdown.bills).sort((a, b) => parseFloat(b) - parseFloat(a)).forEach(denom => {
                const count = cashBreakdown.bills[denom];
                const total = parseFloat(denom) * count;
                const formattedDenom = denom < 1 ? parseFloat(denom).toFixed(2) : denom;
                cashBreakdownText += `  ${formattedDenom} ${currency.symbol} × ${count} = ${formatCurrency(total)}\n`;
            });
            cashBreakdownText += '\n';
        }

        // Kovanice
        if (Object.keys(cashBreakdown.coins).length > 0) {
            cashBreakdownText += `${coinsLabel}:\n`;
            Object.keys(cashBreakdown.coins).sort((a, b) => parseFloat(b) - parseFloat(a)).forEach(denom => {
                const count = cashBreakdown.coins[denom];
                const total = parseFloat(denom) * count;
                const formattedDenom = denom < 1 ? parseFloat(denom).toFixed(2) : denom;
                cashBreakdownText += `  ${formattedDenom} ${currency.symbol} × ${count} = ${formatCurrency(total)}\n`;
            });
        }
    }

    // Generiši izveštaj sa prevodima
    const reportTitle = typeof t === 'function' ? t('dnevni_pazar').toUpperCase() : 'DNEVNI PAZAR';
    const datumLabel = typeof t === 'function' ? t('datum_label_report') : 'Datum:';
    const smenaLabel = typeof t === 'function' ? t('smena_label_report') : 'Smena:';
    const zaposleniLabel = typeof t === 'function' ? t('zaposleni_label_report') : 'Zaposleni:';
    const valutaLabel = typeof t === 'function' ? t('valuta_label') : 'Valuta:';
    const iznosiPazaraTitle = typeof t === 'function' ? t('iznosi_pazara').toUpperCase() : 'IZNOSI PAZARA';
    const gotovinaLabel = typeof t === 'function' ? t('gotovina') : 'Gotovina';
    const karticeLabel = typeof t === 'function' ? t('kartice') : 'Kartice';
    const ukupnoLabel = typeof t === 'function' ? t('ukupno').toUpperCase() : 'UKUPNO';
    const stanjeKaseTitle = typeof t === 'function' ? t('stanje_kase').toUpperCase() : 'STANJE KASE';
    const pocetnoLabel = typeof t === 'function' ? t('pocetno_stanje') : 'Početno stanje';
    const stvarnoLabel = typeof t === 'function' ? t('stvarno_stanje') : 'Stvarno stanje';
    const ocekivanoLabel = typeof t === 'function' ? t('ocekivano') : 'Očekivano:';
    const razlikaLabel = typeof t === 'function' ? t('razlika') : 'Razlika';
    const visakText = typeof t === 'function' ? t('visak') : 'višak';
    const manjakText = typeof t === 'function' ? t('manjak') : 'manjak';
    const izvestajFooter = typeof t === 'function' ? t('izvestaj_generisan') : 'Izveštaj generisan putem internog sistema Stockly';
    
    let report = `════════════════════════════════════
${reportTitle}
════════════════════════════════════

${datumLabel} ${formattedDate}
${smenaLabel} ${smenaText}
${zaposleniLabel} ${zaposleni}
${valutaLabel} ${currency.currency}

────────────────────────────────────
${iznosiPazaraTitle}
────────────────────────────────────

${gotovinaLabel}: ${formatCurrency(gotovina)}
${karticeLabel}: ${formatCurrency(kartice)}
────────────────────────────────────
${ukupnoLabel}: ${formatCurrency(ukupno)}
${cashBreakdownText}────────────────────────────────────
${stanjeKaseTitle}
────────────────────────────────────

${pocetnoLabel}: ${formatCurrency(pocetno)}
${stvarnoLabel}: ${formatCurrency(stvarno)}
────────────────────────────────────
${ocekivanoLabel} ${formatCurrency(pocetno + gotovina)}
${razlikaLabel}: ${formatCurrency(Math.abs(razlika))} ${razlika >= 0 ? `(${visakText})` : `(${manjakText})`}

────────────────────────────────────

${izvestajFooter}
`;

    return report;
}

/**
 * Kopira izveštaj u clipboard
 */
function copyReport() {
    const report = generateReport();
    
    const successMsg = typeof t === 'function' ? t('izvestaj_kopiran') : 'Izveštaj je kopiran u clipboard.';
    navigator.clipboard.writeText(report).then(() => {
        showSuccess(successMsg);
    }).catch(() => {
        // Fallback za starije pretraživače
        const textarea = document.createElement('textarea');
        textarea.value = report;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showSuccess(successMsg);
    });

    // Prikaži preview
    showReportPreview(report);
}

/**
 * Šalje izveštaj preko WhatsApp-a
 */
function sendWhatsAppReport() {
    const report = generateReport();
    const encodedReport = encodeURIComponent(report);
    const whatsappUrl = `https://wa.me/?text=${encodedReport}`;
    window.open(whatsappUrl, '_blank');
    
    showReportPreview(report);
}

/**
 * Šalje izveštaj preko Viber-a
 */
function sendViberReport() {
    const report = generateReport();
    const encodedReport = encodeURIComponent(report);
    const viberUrl = `viber://forward?text=${encodedReport}`;
    
    // Pokušaj da otvoriš Viber, ako ne uspe, kopiraj u clipboard
    try {
        window.location.href = viberUrl;
        setTimeout(() => {
            // Ako se ne otvori Viber, kopiraj u clipboard
            const successMsg = typeof t === 'function' ? t('izvestaj_kopiran_viber') : 'Izveštaj je kopiran. Otvorite Viber i nalepite poruku.';
            navigator.clipboard.writeText(report).then(() => {
                showSuccess(successMsg);
            });
        }, 1000);
    } catch (e) {
        const successMsg = typeof t === 'function' ? t('izvestaj_kopiran_viber') : 'Izveštaj je kopiran. Otvorite Viber i nalepite poruku.';
        navigator.clipboard.writeText(report).then(() => {
            showSuccess(successMsg);
        });
    }

    showReportPreview(report);
}

/**
 * Prikazuje preview izveštaja
 */
function showReportPreview(report) {
    const preview = document.getElementById('report-preview');
    const content = document.getElementById('report-preview-content');
    
    if (preview && content) {
        content.textContent = report;
        preview.style.display = 'block';
        preview.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

/**
 * Prikazuje status banner
 */
function showStatusBanner(type, message) {
    const banner = document.getElementById('pazar-status-banner');
    const title = document.getElementById('status-title');
    const msg = document.getElementById('status-message');

    if (!banner || !title || !msg) return;

    const titles = {
        'sacuvan': 'Pazar sačuvan',
        'zakljucen': 'Pazar zaključen',
        'postoji': 'Postojeći pazar'
    };

    title.textContent = titles[type] || 'Status';
    msg.textContent = message;

    banner.classList.remove('locked');
    if (type === 'zakljucen') {
        banner.classList.add('locked');
    }

    banner.style.display = 'block';
}

/**
 * Sakriva status banner
 */
function hideStatusBanner() {
    const banner = document.getElementById('pazar-status-banner');
    if (banner) {
        banner.style.display = 'none';
    }
}

/**
 * Vraća trenutnu valutu na osnovu jezika
 */
function getCurrentCurrency() {
    const currentLanguage = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'sr';
    return CURRENCY_CONFIG[currentLanguage] || CURRENCY_CONFIG['sr'];
}

/**
 * Formatira valutu
 */
function formatCurrency(amount) {
    const currency = getCurrentCurrency();
    const locale = {
        'sr': 'sr-RS',
        'en': 'en-US',
        'de': 'de-DE'
    }[typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'sr'] || 'sr-RS';
    
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency.currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

/**
 * Postavlja cash breakdown UI
 */
function setupCashBreakdown() {
    const currency = getCurrentCurrency();
    
    // Ažurira currency badge
    const currencyBadge = document.getElementById('currency-badge');
    if (currencyBadge) {
        currencyBadge.textContent = currency.currency;
    }
    
    // Generiše novčanice
    generateCashInputs('bills-grid', currency.bills, currency);
    
    // Generiše kovanice
    generateCashInputs('coins-grid', currency.coins, currency);
    
    // Postavlja event listenere
    setupCashBreakdownListeners();
    
    // Ne pozivaj translatePage() ovde jer će to dovesti do beskonačne petlje
    // translatePage() će biti pozvan na drugim mestima kada je potrebno
}

/**
 * Generiše input polja za novčanice/kovanice
 */
function generateCashInputs(containerId, denominations, currency) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    
    denominations.forEach(denom => {
        const item = document.createElement('div');
        item.className = 'cash-breakdown-item';
        // Formatiraj denominaciju (za kovanice manje od 1)
        const formattedDenom = denom < 1 ? denom.toFixed(2) : denom;
        item.innerHTML = `
            <label class="cash-denomination-label">
                <span class="denomination-value">${formattedDenom} ${currency.symbol}</span>
            </label>
            <input 
                type="number" 
                class="cash-denomination-input" 
                data-denomination="${denom}"
                data-type="${containerId.includes('bills') ? 'bill' : 'coin'}"
                min="0"
                step="1"
                value="0"
                placeholder="0"
            >
            <span class="denomination-total">0.00</span>
        `;
        container.appendChild(item);
    });
}

/**
 * Postavlja event listenere za cash breakdown
 */
function setupCashBreakdownListeners() {
    document.querySelectorAll('.cash-denomination-input').forEach(input => {
        input.addEventListener('input', () => {
            updateDenominationTotal(input);
            calculateCashBreakdown();
        });
    });
}

/**
 * Ažurira total za pojedinačnu denominaciju
 */
function updateDenominationTotal(input) {
    const denom = parseFloat(input.dataset.denomination);
    const count = parseInt(input.value) || 0;
    const total = denom * count;
    
    const totalSpan = input.parentElement.querySelector('.denomination-total');
    if (totalSpan) {
        totalSpan.textContent = formatCurrency(total);
    }
}

/**
 * Računa ukupan cash breakdown i popunjava gotovinu
 */
function calculateCashBreakdown() {
    const currency = getCurrentCurrency();
    let totalBills = 0;
    let totalCoins = 0;
    
    // Računa novčanice
    document.querySelectorAll('#bills-grid .cash-denomination-input').forEach(input => {
        const denom = parseFloat(input.dataset.denomination);
        const count = parseInt(input.value) || 0;
        totalBills += denom * count;
    });
    
    // Računa kovanice
    document.querySelectorAll('#coins-grid .cash-denomination-input').forEach(input => {
        const denom = parseFloat(input.dataset.denomination);
        const count = parseInt(input.value) || 0;
        totalCoins += denom * count;
    });
    
    const totalCash = totalBills + totalCoins;
    
    // Ažurira prikaze
    const totalBillsEl = document.getElementById('total-bills');
    const totalCoinsEl = document.getElementById('total-coins');
    const totalCashEl = document.getElementById('total-cash-breakdown');
    
    if (totalBillsEl) totalBillsEl.textContent = formatCurrency(totalBills);
    if (totalCoinsEl) totalCoinsEl.textContent = formatCurrency(totalCoins);
    if (totalCashEl) totalCashEl.textContent = formatCurrency(totalCash);
    
    // Popunjava gotovinu automatski samo ako je breakdown mode aktivan
    const breakdownMode = document.getElementById('mode-breakdown')?.checked;
    if (breakdownMode) {
        const gotovinaInput = document.getElementById('pazar-gotovina');
        if (gotovinaInput) {
            gotovinaInput.value = totalCash > 0 ? totalCash.toFixed(2) : '';
            calculateTotals();
        }
    }
}

/**
 * Generiše ID za pazar
 */
function generatePazarId() {
    return 'pazar_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Vraća sve pazare iz storage-a
 */
function getAllPazari() {
    try {
        const stored = localStorage.getItem(PAZAR_STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error('Greška pri učitavanju pazara:', error);
        return [];
    }
}

/**
 * Čuva pazar u storage
 */
function savePazarToStorage(pazar) {
    const pazari = getAllPazari();
    const index = pazari.findIndex(p => p.id === pazar.id);

    if (index >= 0) {
        pazari[index] = pazar;
    } else {
        pazari.push(pazar);
    }

    localStorage.setItem(PAZAR_STORAGE_KEY, JSON.stringify(pazari));
}

/**
 * Vraća pazar po datumu i smeni
 */
function getPazarByDateAndSmena(datum, smena) {
    const pazari = getAllPazari();
    return pazari.find(p => p.datum === datum && p.smena === smena);
}

/**
 * Vraća pazar po ID-u
 */
function getPazarById(id) {
    const pazari = getAllPazari();
    return pazari.find(p => p.id === id);
}

// Inicijalizacija kada se DOM učita
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        // Sačekaj malo da se sve učita
        setTimeout(initDnevniPazar, 100);
    });
} else {
    // Sačekaj malo da se sve učita
    setTimeout(initDnevniPazar, 100);
}
