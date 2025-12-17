/**
 * FOOTER.JS
 * 
 * Helper funkcije za footer komponentu
 */

/**
 * Generiše footer HTML
 */
function getFooterHTML() {
    return `
        <footer class="footer">
            <div class="footer-content">
                <div class="footer-section">
                    <a href="dashboard.html" class="footer-logo">
                        <svg class="logo-svg" width="24" height="24" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect x="6" y="28" width="4" height="6" fill="url(#barGradient1)" rx="1"/>
                            <rect x="12" y="24" width="4" height="10" fill="url(#barGradient2)" rx="1"/>
                            <rect x="18" y="20" width="4" height="14" fill="url(#barGradient3)" rx="1"/>
                            <rect x="24" y="16" width="4" height="18" fill="url(#barGradient4)" rx="1"/>
                            <path d="M8 30 L14 26 L20 22 L26 18 L28 16" stroke="url(#lineGradient)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                            <path d="M26 16 L30 12 L28 12 L28 10 L24 10 L24 12 L26 12 Z" fill="url(#arrowGradient)"/>
                            <defs>
                                <linearGradient id="barGradient1" x1="0%" y1="100%" x2="0%" y2="0%">
                                    <stop offset="0%" style="stop-color:#4299E1;stop-opacity:1" />
                                    <stop offset="100%" style="stop-color:#2B6CB0;stop-opacity:1" />
                                </linearGradient>
                                <linearGradient id="barGradient2" x1="0%" y1="100%" x2="0%" y2="0%">
                                    <stop offset="0%" style="stop-color:#4299E1;stop-opacity:1" />
                                    <stop offset="100%" style="stop-color:#2B6CB0;stop-opacity:1" />
                                </linearGradient>
                                <linearGradient id="barGradient3" x1="0%" y1="100%" x2="0%" y2="0%">
                                    <stop offset="0%" style="stop-color:#4299E1;stop-opacity:1" />
                                    <stop offset="100%" style="stop-color:#2B6CB0;stop-opacity:1" />
                                </linearGradient>
                                <linearGradient id="barGradient4" x1="0%" y1="100%" x2="0%" y2="0%">
                                    <stop offset="0%" style="stop-color:#4299E1;stop-opacity:1" />
                                    <stop offset="100%" style="stop-color:#2B6CB0;stop-opacity:1" />
                                </linearGradient>
                                <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" style="stop-color:#4299E1;stop-opacity:1" />
                                    <stop offset="100%" style="stop-color:#2B6CB0;stop-opacity:1" />
                                </linearGradient>
                                <linearGradient id="arrowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" style="stop-color:#4299E1;stop-opacity:1" />
                                    <stop offset="100%" style="stop-color:#2B6CB0;stop-opacity:1" />
                                </linearGradient>
                            </defs>
                        </svg>
                        <span class="logo-text">Stockly</span>
                    </a>
                    <p class="footer-description" data-i18n="footer_description">Profesionalni sistem za upravljanje zalihama i trebovanjima.</p>
                </div>

                <div class="footer-section">
                    <h3 class="footer-section-title" data-i18n="navigacija">Navigacija</h3>
                    <ul class="footer-links">
                        <li><a href="dashboard.html" class="footer-link" data-i18n="dashboard">Dashboard</a></li>
                        <li><a href="index.html" class="footer-link" data-i18n="trebovanje">Trebovanje</a></li>
                        <li><a href="articles.html" class="footer-link" data-i18n="artikli">Artikli</a></li>
                        <li><a href="history.html" class="footer-link" data-i18n="istorija">Istorija</a></li>
                    </ul>
                </div>

                <div class="footer-section">
                    <h3 class="footer-section-title" data-i18n="resursi">Resursi</h3>
                    <ul class="footer-links">
                        <li><a href="analytics.html" class="footer-link" data-i18n="analitika">Analitika</a></li>
                        <li><a href="users.html" class="footer-link" data-i18n="korisnici">Korisnici</a></li>
                        <li><a href="audit.html" class="footer-link" data-i18n="audit_log">Audit Log</a></li>
                    </ul>
                </div>

                <div class="footer-section">
                    <h3 class="footer-section-title" data-i18n="kontakt">Kontakt</h3>
                    <div class="footer-social">
                        <a href="#" class="social-link" aria-label="Email" title="Email">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                                <polyline points="22,6 12,13 2,6"/>
                            </svg>
                        </a>
                        <a href="#" class="social-link" aria-label="WhatsApp" title="WhatsApp">
                            <svg viewBox="0 0 24 24" fill="currentColor">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                            </svg>
                        </a>
                        <a href="#" class="social-link" aria-label="Viber" title="Viber">
                            <svg viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12.5 0C5.8 0 .3 4.8.1 11.4c0 1.2.2 2.4.6 3.5L0 24l9.2-2.4c1 .3 2 .4 3 .4h.3c6.6-.2 11.9-5.3 11.9-11.9C24 5.4 18.9.1 12.5 0zm.1 19.4c-.8 0-1.6-.1-2.4-.3l-1.5-.4-1.5.4-3.3.9.9-3.2.4-1.5-.4-1.5c-.2-.8-.3-1.6-.3-2.4 0-5.2 4.3-9.4 9.5-9.4s9.4 4.2 9.4 9.4-4.2 9.4-9.4 9.4z"/>
                            </svg>
                        </a>
                    </div>
                </div>
            </div>

            <div class="footer-bottom">
                <p class="footer-copyright">
                    &copy; <span id="current-year"></span> Stockly. <span data-i18n="sva_prava_zadrzana">Sva prava zadržana.</span>
                </p>
                <div class="footer-legal">
                    <a href="#" class="footer-legal-link" data-i18n="pravila_privatnosti">Pravila privatnosti</a>
                    <a href="#" class="footer-legal-link" data-i18n="uslovi_koriscenja">Uslovi korišćenja</a>
                </div>
            </div>
        </footer>
    `;
}

/**
 * Inicijalizuje footer - postavlja godinu i sakriva admin sekcije za zaposlene
 */
function initFooter() {
    const yearElement = document.getElementById('current-year');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
    
    // Proveri da li je korisnik admin i prikaži/sakrij admin sekcije
    if (typeof isAdmin === 'function' && typeof getCurrentUser === 'function') {
        const user = getCurrentUser();
        const isUserAdmin = user && user.role === 'admin';
        
        const adminSections = document.querySelectorAll('.footer-section.admin-only');
        adminSections.forEach(section => {
            if (isUserAdmin) {
                section.classList.add('show');
            } else {
                section.classList.remove('show');
            }
        });
    }
}

// Auto-inicijalizacija kada se DOM učita
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFooter);
} else {
    initFooter();
}
