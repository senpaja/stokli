/**
 * MESSAGE.JS
 * 
 * Ovaj modul generiše tekst trebovanja u određenom formatu
 * i omogućava kopiranje i slanje preko WhatsApp-a i Viber-a.
 */

/**
 * Generiše profesionalni tekst trebovanja iz korpe
 * Format:
 * 
 * ════════════════════════════════════
 * TREBOVANJE
 * ════════════════════════════════════
 * 
 * Lokal: [naziv lokala]
 * Datum: [datum i vreme]
 * Zaposleni: [ime zaposlenog]
 * Prioritet: [prioritet]
 * 
 * ────────────────────────────────────
 * SADRŽAJ
 * ────────────────────────────────────
 * 
 * PIĆE:
 * • Naziv artikla × količina
 * 
 * HRANA:
 * • Naziv artikla × količina
 * 
 * OSTALO:
 * • Naziv artikla × količina
 * 
 * ────────────────────────────────────
 * 
 * Trebovanje generisano putem internog sistema
 * 
 * @param {Object} cartBySections - Artikli grupisani po sekcijama
 * @param {Object} options - Dodatne opcije (priority, localName)
 * @returns {string} - Formatiran tekst trebovanja
 */
function generateMessage(cartBySections, options = {}) {
    const sections = ['pice', 'hrana', 'ostalo'];
    
    // Uzima trenutni jezik - uvek najnoviji iz localStorage
    const getCurrentLang = () => {
        if (typeof getCurrentLanguage === 'function') {
            return getCurrentLanguage();
        }
        // Fallback: čita direktno iz localStorage
        return localStorage.getItem('stockly_language') || 'sr';
    };
    
    const currentLanguage = getCurrentLang();
    const localeMap = {
        'sr': 'sr-RS',
        'en': 'en-US',
        'de': 'de-DE'
    };
    const locale = localeMap[currentLanguage] || 'sr-RS';
    
    // Uzima prevode za sekcije - uvek koristi najnoviji jezik
    const getSectionName = (section) => {
        if (typeof t === 'function') {
            const key = section === 'pice' ? 'pice_velika' : (section === 'hrana' ? 'hrana_velika' : 'ostalo_velika');
            const translation = t(key);
            // Ako prevod ne postoji, koristi fallback
            if (translation && translation !== key) {
                return translation;
            }
        }
        // Fallback na osnovu jezika
        if (currentLanguage === 'en') {
            return section === 'pice' ? 'BEVERAGES' : (section === 'hrana' ? 'FOOD' : 'OTHER');
        } else if (currentLanguage === 'de') {
            return section === 'pice' ? 'GETRÄNKE' : (section === 'hrana' ? 'ESSEN' : 'SONSTIGES');
        }
        return section === 'pice' ? 'PIĆE' : (section === 'hrana' ? 'HRANA' : 'OSTALO');
    };
    
    const sectionNames = {
        pice: getSectionName('pice'),
        hrana: getSectionName('hrana'),
        ostalo: getSectionName('ostalo')
    };

    // Trenutni datum i vreme (formatira prema jeziku)
    const now = new Date();
    const dateStr = now.toLocaleDateString(locale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
    const timeStr = now.toLocaleTimeString(locale, {
        hour: '2-digit',
        minute: '2-digit'
    });

    // Uzima informacije o korisniku (ako je funkcija dostupna)
    let currentUser = null;
    let employeeName = '';
    if (typeof getCurrentUser === 'function') {
        currentUser = getCurrentUser();
        employeeName = currentUser ? currentUser.username : '';
    }
    
    const localName = options.localName || '';
    const priority = options.priority || 'STANDARD';

    // Prioritet prikaz (uzima prevode - uvek najnoviji jezik)
    const getPriorityDisplay = (priority) => {
        if (typeof t === 'function') {
            if (priority === 'HITNO') {
                const translation = t('hitno_prioritet');
                if (translation && translation !== 'hitno_prioritet') return translation;
            }
            if (priority === 'STANDARD') {
                const translation = t('standard_prioritet');
                if (translation && translation !== 'standard_prioritet') return translation;
            }
            if (priority === 'NISKI') {
                const translation = t('niski_prioritet_poruka');
                if (translation && translation !== 'niski_prioritet_poruka') return translation;
            }
        }
        // Fallback na osnovu jezika
        if (currentLanguage === 'en') {
            if (priority === 'HITNO') return '🚨 URGENT';
            if (priority === 'STANDARD') return 'Standard';
            if (priority === 'NISKI') return '⚪ Low Priority';
        } else if (currentLanguage === 'de') {
            if (priority === 'HITNO') return '🚨 DRINGEND';
            if (priority === 'STANDARD') return 'Standard';
            if (priority === 'NISKI') return '⚪ Niedrige Priorität';
        }
        // Srpski fallback
        if (priority === 'HITNO') return '🚨 HITNO';
        if (priority === 'STANDARD') return 'Standard';
        if (priority === 'NISKI') return '⚪ Niski prioritet';
        return priority;
    };
    const priorityDisplay = getPriorityDisplay(priority);

    // Uzima prevode za labele - uvek najnoviji jezik
    const getLabel = (key, fallback) => {
        if (typeof t === 'function') {
            const translation = t(key);
            // Ako prevod postoji i nije jednak ključu, koristi ga
            if (translation && translation !== key) {
                return translation;
            }
        }
        // Fallback na osnovu jezika
        if (currentLanguage === 'en') {
            const enFallbacks = {
                'trebovanje_naslov': 'REQUISITION',
                'lokal_label': 'Location:',
                'datum_label': 'Date:',
                'zaposleni_label': 'Employee:',
                'prioritet_label': 'Priority:',
                'sadrzaj_naslov': 'CONTENT',
                'trebovanje_footer': 'Requisition generated via internal system'
            };
            return enFallbacks[key] || fallback;
        } else if (currentLanguage === 'de') {
            const deFallbacks = {
                'trebovanje_naslov': 'ANFORDERUNG',
                'lokal_label': 'Standort:',
                'datum_label': 'Datum:',
                'zaposleni_label': 'Mitarbeiter:',
                'prioritet_label': 'Priorität:',
                'sadrzaj_naslov': 'INHALT',
                'trebovanje_footer': 'Anforderung über internes System generiert'
            };
            return deFallbacks[key] || fallback;
        }
        return fallback;
    };

    let message = '';

    // HEADER
    message += '════════════════════════════════════\n';
    message += `${getLabel('trebovanje_naslov', 'TREBOVANJE')}\n`;
    message += '════════════════════════════════════\n\n';

    // Informacije o lokalu, datumu, zaposlenom
    if (localName) {
        message += `${getLabel('lokal_label', 'Lokal:')} ${localName}\n`;
    }
    message += `${getLabel('datum_label', 'Datum:')} ${dateStr} ${timeStr}\n`;
    if (employeeName) {
        message += `${getLabel('zaposleni_label', 'Zaposleni:')} ${employeeName}\n`;
    }
    message += `${getLabel('prioritet_label', 'Prioritet:')} ${priorityDisplay}\n`;

    // Separator
    message += '\n────────────────────────────────────\n';
    message += `${getLabel('sadrzaj_naslov', 'SADRŽAJ')}\n`;
    message += '────────────────────────────────────\n\n';

    // Dodaje artikle po sekcijama
    sections.forEach(section => {
        const items = cartBySections[section] || [];
        
        if (items.length > 0) {
            message += `${sectionNames[section]}:\n`;
            items.forEach(item => {
                message += `• ${item.name} × ${item.quantity}\n`;
            });
            message += '\n';
        }
    });

    // FOOTER
    message += '────────────────────────────────────\n\n';
    message += `${getLabel('trebovanje_footer', 'Trebovanje generisano putem internog sistema')}\n`;

    return message;
}

/**
 * Kopira tekst u clipboard
 * @param {string} text - Tekst za kopiranje
 * @returns {Promise<boolean>} - Uspešnost operacije
 */
async function copyToClipboard(text) {
    try {
        // Moderni pristup sa Clipboard API
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            return true;
        } else {
            // Fallback za starije pretraživače
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            document.body.appendChild(textArea);
            textArea.select();
            const success = document.execCommand('copy');
            document.body.removeChild(textArea);
            return success;
        }
    } catch (error) {
        console.error('Greška pri kopiranju:', error);
        return false;
    }
}

/**
 * Generiše WhatsApp deep-link URL
 * @param {string} text - Tekst poruke
 * @returns {string} - WhatsApp URL
 */
function getWhatsAppUrl(text) {
    // WhatsApp koristi format: https://wa.me/?text=ENCODED_TEXT
    const encodedText = encodeURIComponent(text);
    return `https://wa.me/?text=${encodedText}`;
}

/**
 * Generiše Viber deep-link URL
 * @param {string} text - Tekst poruke
 * @returns {string} - Viber URL
 */
function getViberUrl(text) {
    // Viber koristi format: viber://forward?text=ENCODED_TEXT
    // Za web: https://viber.com/forward?text=ENCODED_TEXT
    const encodedText = encodeURIComponent(text);
    return `viber://forward?text=${encodedText}`;
}

/**
 * Otvara WhatsApp sa porukom
 * @param {string} text - Tekst poruke
 */
function openWhatsApp(text) {
    const url = getWhatsAppUrl(text);
    window.open(url, '_blank');
}

/**
 * Otvara Viber sa porukom
 * @param {string} text - Tekst poruke
 */
function openViber(text) {
    const url = getViberUrl(text);
    
    // Pokušaj da otvoriš Viber aplikaciju
    window.location.href = url;
    
    // Fallback: ako aplikacija nije instalirana, otvori web verziju
    setTimeout(() => {
        const webUrl = `https://viber.com/forward?text=${encodeURIComponent(text)}`;
        window.open(webUrl, '_blank');
    }, 500);
}

