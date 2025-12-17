/**
 * THEME.JS
 * 
 * Dark mode toggle i tema upravljanje
 */

const THEME_STORAGE_KEY = 'cafe_theme';
const THEME_ATTRIBUTE = 'data-theme';

/**
 * Inicijalizuje temu pri učitavanju stranice
 */
function initTheme() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || 'light';
    setTheme(savedTheme);
    updateThemeToggleIcon(savedTheme);
}

/**
 * Postavlja temu
 * @param {string} theme - 'light' ili 'dark'
 */
function setTheme(theme) {
    document.documentElement.setAttribute(THEME_ATTRIBUTE, theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    updateThemeToggleIcon(theme);
}

/**
 * Menja temu (toggle)
 */
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute(THEME_ATTRIBUTE) || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
}

/**
 * Ažurira ikonicu toggle dugmeta
 * @param {string} theme - 'light' ili 'dark'
 */
function updateThemeToggleIcon(theme) {
    const toggleBtn = document.getElementById('theme-toggle');
    const sidebarToggleBtn = document.getElementById('sidebar-theme-toggle');
    
    const updateButton = (btn) => {
        if (!btn) return;
        
        // Ukloni postojeći sadržaj
        btn.innerHTML = '';
        
        // Dodaj SVG ikonu
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2');
        svg.style.width = '18px';
        svg.style.height = '18px';
        
        if (theme === 'light') {
            // Mesec za dark mode
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z');
            svg.appendChild(path);
            btn.title = 'Uključi dark mode';
        } else {
            // Sunce za light mode
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', '12');
            circle.setAttribute('cy', '12');
            circle.setAttribute('r', '5');
            svg.appendChild(circle);
            const lines = [
                {x1: '12', y1: '1', x2: '12', y2: '3'},
                {x1: '12', y1: '21', x2: '12', y2: '23'},
                {x1: '4.22', y1: '4.22', x2: '5.64', y2: '5.64'},
                {x1: '18.36', y1: '18.36', x2: '19.78', y2: '19.78'},
                {x1: '1', y1: '12', x2: '3', y2: '12'},
                {x1: '21', y1: '12', x2: '23', y2: '12'},
                {x1: '4.22', y1: '19.78', x2: '5.64', y2: '18.36'},
                {x1: '18.36', y1: '5.64', x2: '19.78', y2: '4.22'}
            ];
            lines.forEach(line => {
                const lineEl = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                Object.keys(line).forEach(key => lineEl.setAttribute(key, line[key]));
                svg.appendChild(lineEl);
            });
            btn.title = 'Uključi light mode';
        }
        
        btn.appendChild(svg);
    };
    
    updateButton(toggleBtn);
    updateButton(sidebarToggleBtn);
}

/**
 * Vraća trenutnu temu
 * @returns {string} - 'light' ili 'dark'
 */
function getCurrentTheme() {
    return document.documentElement.getAttribute(THEME_ATTRIBUTE) || 'light';
}

// Inicijalizuje temu kada se DOM učita
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTheme);
} else {
    initTheme();
}

