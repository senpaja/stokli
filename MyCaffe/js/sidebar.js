/**
 * SIDEBAR.JS
 * 
 * Zajednička logika za sidebar navigaciju na svim stranicama
 */

/**
 * Inicijalizuje sidebar funkcionalnosti
 */
function initSidebar() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    // Prikazuje korisničko ime i ulogu u sidebar-u
    const sidebarUsername = document.getElementById('sidebar-username');
    const sidebarRole = document.getElementById('sidebar-role');
    
    if (sidebarUsername) sidebarUsername.textContent = currentUser.username;
    if (sidebarRole) {
        sidebarRole.textContent = currentUser.role === 'admin' ? 'Administrator' : 'Zaposleni';
    }

    // Prikazuje admin sekciju ako je admin
    if (isAdmin() && !isImpersonating()) {
        const adminNavSection = document.getElementById('admin-nav-section');
        if (adminNavSection) adminNavSection.style.display = 'block';
    }

    // Sakriva/skriva modul Dnevni Pazar na osnovu permisije
    const dnevniPazarNav = document.querySelector('.nav-item[data-page="dnevni-pazar"]');
    if (dnevniPazarNav) {
        // Proverava permisiju
        const canUse = currentUser.role === 'admin' || 
                      (currentUser.permissions && currentUser.permissions.can_use_daily_cash === true);
        
        if (!canUse) {
            dnevniPazarNav.style.display = 'none';
        } else {
            dnevniPazarNav.style.display = 'flex';
        }
    }

    // Postavlja language toggle
    setupLanguageToggle();
    
    // Postavlja theme toggle
    setupThemeToggle();
    
    // Postavlja logout button
    setupLogoutButton();
    
    // Postavlja mobile menu toggle
    setupMobileMenu();
    
    // Postavlja aktivni nav item
    setActiveNavItem();
}

/**
 * Postavlja language toggle button-e
 */
function setupLanguageToggle() {
    const languageToggle = document.getElementById('language-toggle');
    const sidebarLanguageToggle = document.getElementById('sidebar-language-toggle');
    
    const handleLanguageToggle = () => {
        if (typeof toggleLanguage === 'function') {
            toggleLanguage();
        }
    };
    
    if (languageToggle) {
        languageToggle.addEventListener('click', handleLanguageToggle);
    }
    
    if (sidebarLanguageToggle) {
        sidebarLanguageToggle.addEventListener('click', handleLanguageToggle);
    }
}

/**
 * Postavlja theme toggle button-e
 */
function setupThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    const sidebarThemeToggle = document.getElementById('sidebar-theme-toggle');
    
    const handleThemeToggle = () => {
        if (typeof toggleTheme === 'function') {
            toggleTheme();
        }
    };
    
    if (themeToggle) {
        themeToggle.addEventListener('click', handleThemeToggle);
    }
    
    if (sidebarThemeToggle) {
        sidebarThemeToggle.addEventListener('click', handleThemeToggle);
    }
}

/**
 * Postavlja logout button-e
 */
function setupLogoutButton() {
    const logoutBtn = document.getElementById('logout-btn');
    const sidebarLogoutBtn = document.getElementById('sidebar-logout-btn');
    
    const handleLogout = () => {
        const message = typeof t === 'function' ? t('da_li_ste_sigurni_da_zelite_da_se_odjavite') : 'Da li ste sigurni da želite da se odjavite?';
        if (confirm(message)) {
            if (typeof logout === 'function') {
                logout();
            }
            window.location.href = 'login.html';
        }
    };
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    if (sidebarLogoutBtn) {
        sidebarLogoutBtn.addEventListener('click', handleLogout);
    }
}

/**
 * Postavlja mobile menu toggle
 */
function setupMobileMenu() {
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const sidebar = document.querySelector('.dashboard-sidebar');
    
    if (mobileMenuToggle && sidebar) {
        mobileMenuToggle.addEventListener('click', () => {
            const isOpen = sidebar.classList.contains('mobile-open');
            sidebar.classList.toggle('mobile-open');
            document.body.classList.toggle('sidebar-open', !isOpen);
        });
        
        // Zatvara sidebar kada se klikne van njega
        document.addEventListener('click', (e) => {
            if (sidebar.classList.contains('mobile-open') && 
                !sidebar.contains(e.target) && 
                !mobileMenuToggle.contains(e.target)) {
                sidebar.classList.remove('mobile-open');
                document.body.classList.remove('sidebar-open');
            }
        });
        
        // Zatvara sidebar na ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && sidebar.classList.contains('mobile-open')) {
                sidebar.classList.remove('mobile-open');
                document.body.classList.remove('sidebar-open');
            }
        });
    }
}

/**
 * Postavlja aktivni nav item na osnovu trenutne stranice
 */
function setActiveNavItem() {
    const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
    const pageMap = {
        'dashboard.html': 'dashboard',
        'index.html': 'trebovanje',
        'articles.html': 'artikli',
        'dnevni-pazar.html': 'dnevni-pazar',
        'dnevni-pazar-lista.html': 'dnevni-pazar-lista',
        'users.html': 'korisnici',
        'analytics.html': 'analitika',
        'audit.html': 'audit'
    };
    
    const currentPageKey = pageMap[currentPage] || 'dashboard';
    
    document.querySelectorAll('.nav-item').forEach(item => {
        const itemPage = item.getAttribute('data-page');
        if (itemPage === currentPageKey) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// Inicijalizuje sidebar kada se DOM učita
// Ne pozivamo direktno ovde jer će to uraditi svaka stranica koja koristi sidebar
// Umesto toga, eksportujemo funkciju koja se poziva iz stranica

