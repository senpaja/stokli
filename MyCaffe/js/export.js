/**
 * EXPORT.JS
 * 
 * Modul za export i backup podataka.
 * Omogućava export artikala, trebovanja i backup svih podataka.
 */

/**
 * Eksportuje artikle u CSV format
 * @returns {boolean} - Uspešnost operacije
 */
function exportArticles() {
    const articles = getAllArticles();
    
    if (articles.length === 0) {
        if (typeof showInfo === 'function') {
            showInfo('Nema artikala za export');
        }
        return false;
    }

    // Formatira podatke za CSV
    let csv = 'Naziv,Sekcija\n';
    
    articles.forEach(article => {
        const sectionNames = {
            'pice': 'Piće',
            'hrana': 'Hrana',
            'ostalo': 'Ostalo'
        };
        csv += `"${article.name}","${sectionNames[article.section] || article.section}"\n`;
    });

    // Kreira download link
    downloadFile(csv, 'artikli.csv', 'text/csv');
    
    if (typeof showSuccess === 'function') {
        showSuccess('Artikli su eksportovani');
    }
    
    return true;
}

/**
 * Eksportuje trebovanja u tekst format
 * @returns {boolean} - Uspešnost operacije
 */
function exportTrebovanja() {
    const history = getTrebovanjeHistory();
    
    if (history.length === 0) {
        if (typeof showInfo === 'function') {
            showInfo('Nema trebovanja za export');
        }
        return false;
    }

    let text = 'ISTORIJA TREBOVANJA\n';
    text += '='.repeat(50) + '\n\n';
    
    history.forEach((trebovanje, index) => {
        const date = new Date(trebovanje.timestamp);
        text += `${index + 1}. ${date.toLocaleDateString('sr-RS')} - ${trebovanje.username}\n`;
        text += `   Prioritet: ${trebovanje.priority || 'STANDARD'}\n`;
        if (trebovanje.localName) {
            text += `   Lokal: ${trebovanje.localName}\n`;
        }
        text += `   Artikala: ${trebovanje.itemCount}\n`;
        text += '\n   Artikli:\n';
        trebovanje.items.forEach(item => {
            text += `   - ${item.name} x ${item.quantity}\n`;
        });
        text += '\n' + '-'.repeat(50) + '\n\n';
    });

    downloadFile(text, `trebovanja_${new Date().toISOString().split('T')[0]}.txt`, 'text/plain');
    
    if (typeof showSuccess === 'function') {
        showSuccess('Trebovanja su eksportovana');
    }
    
    return true;
}

/**
 * Kreira backup svih podataka
 * @returns {boolean} - Uspešnost operacije
 */
function createBackup() {
    try {
        const backup = {
            version: '1.0',
            timestamp: new Date().toISOString(),
            articles: getAllArticles(),
            users: getStoredUsers(),
            trebovanjeHistory: getTrebovanjeHistory(),
            templates: getTemplates(),
            auditLog: getAuditLog()
        };

        const json = JSON.stringify(backup, null, 2);
        downloadFile(json, `backup_${new Date().toISOString().split('T')[0]}.json`, 'application/json');
        
        if (typeof showSuccess === 'function') {
            showSuccess('Backup je kreiran');
        }
        
        return true;
    } catch (error) {
        console.error('Greška pri kreiranju backup-a:', error);
        if (typeof showError === 'function') {
            showError('Greška pri kreiranju backup-a');
        }
        return false;
    }
}

/**
 * Učitava backup podataka
 * @param {File} file - Backup fajl
 * @returns {Promise<Object>} - { success: boolean, message: string }
 */
async function restoreBackup(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const backup = JSON.parse(e.target.result);
                
                // Validacija backup strukture
                if (!backup.version) {
                    resolve({ success: false, message: 'Nevažeći backup fajl' });
                    return;
                }

                // Restore podataka
                if (backup.articles) {
                    localStorage.setItem('cafe_articles', JSON.stringify(backup.articles));
                }
                if (backup.users) {
                    localStorage.setItem('cafe_users', JSON.stringify(backup.users));
                }
                if (backup.trebovanjeHistory) {
                    localStorage.setItem('cafe_trebovanje_history', JSON.stringify(backup.trebovanjeHistory));
                }
                if (backup.templates) {
                    localStorage.setItem('cafe_trebovanje_templates', JSON.stringify(backup.templates));
                }
                if (backup.auditLog) {
                    localStorage.setItem('cafe_audit_log', JSON.stringify(backup.auditLog));
                }

                resolve({ success: true, message: 'Backup je uspešno učitano' });
            } catch (error) {
                console.error('Greška pri učitavanju backup-a:', error);
                resolve({ success: false, message: 'Greška pri učitavanju backup-a' });
            }
        };
        
        reader.onerror = () => {
            resolve({ success: false, message: 'Greška pri čitanju fajla' });
        };
        
        reader.readAsText(file);
    });
}

/**
 * Pomocna funkcija za download fajla
 * @param {string} content - Sadržaj fajla
 * @param {string} filename - Ime fajla
 * @param {string} mimeType - MIME tip
 */
function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

