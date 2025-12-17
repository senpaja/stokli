/**
 * DASHBOARD.JS
 * 
 * Logika za dashboard stranicu.
 * Prikazuje informacije i omogućava navigaciju.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Proverava autentifikaciju
    if (!requireAuth()) {
        return;
    }

    const currentUser = getCurrentUser();
    
    // Postavlja impersonation banner ako je potrebno
    setupImpersonationBanner();
    
    // Prikazuje korisničko ime
    const usernameDisplay = document.getElementById('username-display');
    const welcomeUsername = document.getElementById('welcome-username');
    const sidebarUsername = document.getElementById('sidebar-username');
    const sidebarRole = document.getElementById('sidebar-role');
    
    if (usernameDisplay) usernameDisplay.textContent = currentUser.username;
    if (welcomeUsername) welcomeUsername.textContent = currentUser.username;
    if (sidebarUsername) sidebarUsername.textContent = currentUser.username;
    if (sidebarRole) {
        sidebarRole.textContent = currentUser.role === 'admin' ? 'Administrator' : 'Zaposleni';
    }

    // Inicijalizuje sidebar (koristi zajednički sidebar.js)
    if (typeof initSidebar === 'function') {
        initSidebar();
    } else {
        // Fallback ako sidebar.js nije učitan
        // Ako je admin (ili u impersonation režimu), prikazuje admin sekciju u sidebar-u
        if (isAdmin() && !isImpersonating()) {
            const adminNavSection = document.getElementById('admin-nav-section');
            if (adminNavSection) adminNavSection.style.display = 'block';
        }
    }

    // Postavlja logout dugme
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Da li ste sigurni da želite da se odjavite?')) {
                logout();
                window.location.href = 'login.html';
            }
        });
    }

    // Učitava statistike
    updateStats();
    
    // Postavlja export funkcionalnosti (samo admin)
    if (isAdmin() && !isImpersonating()) {
        setupExport();
    }
});

/**
 * Postavlja impersonation banner ako je admin u impersonation režimu
 */
function setupImpersonationBanner() {
    const banner = document.getElementById('impersonation-banner');
    const exitBtn = document.getElementById('exit-impersonation-btn');
    const usernameSpan = document.getElementById('impersonated-username');

    if (isImpersonating()) {
        const currentUser = getCurrentUser();
        if (currentUser) {
            banner.style.display = 'block';
            usernameSpan.textContent = currentUser.username;
            
            exitBtn.addEventListener('click', () => {
                const result = stopImpersonation();
                if (result.success) {
                    // Osvežava stranicu da se vrati na admin nalog
                    window.location.reload();
                } else {
                    alert(result.message);
                }
            });
        }
    } else {
        banner.style.display = 'none';
    }
}

/**
 * Ažurira statistike na dashboard-u
 */
function updateStats() {
    // Broj artikala
    const articles = getAllArticles();
    const totalArticlesEl = document.getElementById('total-articles');
    if (totalArticlesEl) totalArticlesEl.textContent = articles.length;

    // Broj korisnika (samo za admin)
    const totalUsersEl = document.getElementById('total-users');
    if (isAdmin() && !isImpersonating()) {
        const users = getAllUsers();
        if (totalUsersEl) totalUsersEl.textContent = users.length;
        
        // Prikazuje admin module
        const usersModule = document.getElementById('users-module');
        const analyticsModule = document.getElementById('analytics-module');
        const auditModule = document.getElementById('audit-module');
        if (usersModule) usersModule.style.display = 'flex';
        if (analyticsModule) analyticsModule.style.display = 'flex';
        if (auditModule) auditModule.style.display = 'flex';
        
        // Prikazuje dodatne stat kartice
        const trebovanjaCard = document.getElementById('trebovanja-stat-card');
        const templatesCard = document.getElementById('templates-stat-card');
        if (trebovanjaCard) trebovanjaCard.style.display = 'block';
        if (templatesCard) templatesCard.style.display = 'block';
        
        // Učitava dodatne statistike
        if (typeof getSummaryStatistics === 'function') {
            const summary = getSummaryStatistics();
            const totalTrebovanjaEl = document.getElementById('total-trebovanja');
            const totalTemplatesEl = document.getElementById('total-templates');
            if (totalTrebovanjaEl) totalTrebovanjaEl.textContent = summary.totalTrebovanja || 0;
            if (totalTemplatesEl) totalTemplatesEl.textContent = summary.totalTemplates || 0;
        } else {
            // Fallback - broji iz history
            if (typeof getTrebovanjaHistory === 'function') {
                const history = getTrebovanjaHistory();
                const totalTrebovanjaEl = document.getElementById('total-trebovanja');
                if (totalTrebovanjaEl) totalTrebovanjaEl.textContent = history.length || 0;
            }
            if (typeof getTemplates === 'function') {
                const templates = getTemplates();
                const totalTemplatesEl = document.getElementById('total-templates');
                if (totalTemplatesEl) totalTemplatesEl.textContent = templates.length || 0;
            }
        }
    } else {
        if (totalUsersEl) totalUsersEl.textContent = '-';
    }
}

/**
 * Postavlja export funkcionalnosti
 */
function setupExport() {
    const exportSection = document.getElementById('export-section');
    if (exportSection) {
        exportSection.style.display = 'block';
    }

    // Export artikala
    const exportArticlesBtn = document.getElementById('export-articles-btn');
    if (exportArticlesBtn) {
        exportArticlesBtn.addEventListener('click', exportArticles);
    }

    // Export trebovanja
    const exportTrebovanjaBtn = document.getElementById('export-trebovanja-btn');
    if (exportTrebovanjaBtn) {
        exportTrebovanjaBtn.addEventListener('click', exportTrebovanja);
    }

    // Backup
    const backupBtn = document.getElementById('backup-btn');
    if (backupBtn) {
        backupBtn.addEventListener('click', () => {
            if (confirm('Da li želite da kreirate backup svih podataka?')) {
                createBackup();
            }
        });
    }

    // Restore backup
    const restoreInput = document.getElementById('restore-backup-input');
    if (restoreInput) {
        restoreInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (file) {
                if (confirm('Upozorenje: Učitavanje backup-a će zameniti sve postojeće podatke. Da li ste sigurni?')) {
                    const result = await restoreBackup(file);
                    if (result.success) {
                        if (typeof showSuccess === 'function') {
                            showSuccess(result.message);
                        } else {
                            alert(result.message);
                        }
                        // Osvežava stranicu
                        setTimeout(() => {
                            window.location.reload();
                        }, 2000);
                    } else {
                        if (typeof showError === 'function') {
                            showError(result.message);
                        } else {
                            alert(result.message);
                        }
                    }
                }
                // Resetuje input
                restoreInput.value = '';
            }
        });
    }
}

