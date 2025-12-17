/**
 * ARTICLES.JS
 * 
 * Logika za stranicu upravljanja artiklima.
 */

let currentFilter = 'all';

document.addEventListener('DOMContentLoaded', () => {
    // Proverava autentifikaciju
    if (!requireAuth()) {
        return;
    }

    // Inicijalizuje sidebar (ako postoji)
    if (typeof initSidebar === 'function') {
        initSidebar();
    }

    setupAddForm();
    setupFilters();
    renderArticles();
});

/**
 * Postavlja formu za dodavanje artikla
 */
function setupAddForm() {
    const form = document.getElementById('add-article-form');
    const articleNameInput = document.getElementById('article-name');
    const articleSectionSelect = document.getElementById('article-section');
    const errorMessage = document.getElementById('form-error');
    const successMessage = document.getElementById('form-success');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = articleNameInput.value.trim();
        const section = articleSectionSelect.value;

        // Sakriva prethodne poruke
        errorMessage.style.display = 'none';
        successMessage.style.display = 'none';

        // Kreira artikal
        const result = createArticle(name, section);

        if (result.success) {
            // Uspešno dodato
            successMessage.textContent = result.message;
            successMessage.style.display = 'block';

            // Resetuje formu
            form.reset();
            articleNameInput.focus();

            // Osvežava listu artikala
            renderArticles();

            // Sakriva poruku nakon 3 sekunde
            setTimeout(() => {
                successMessage.style.display = 'none';
            }, 3000);
        } else {
            // Greška
            errorMessage.textContent = result.message;
            errorMessage.style.display = 'block';
        }
    });
}

/**
 * Postavlja filter tabove
 */
function setupFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Uklanja aktivnu klasu sa svih tabova
            filterButtons.forEach(b => b.classList.remove('active'));
            // Dodaje aktivnu klasu na kliknuti tab
            btn.classList.add('active');

            // Menja filter
            currentFilter = btn.dataset.filter;
            renderArticles();
        });
    });
}

/**
 * Renderuje artikle
 */
function renderArticles() {
    const container = document.getElementById('articles-container');
    let articles = getAllArticles();

    // Filtrira artikle po sekciji
    if (currentFilter !== 'all') {
        articles = articles.filter(article => article.section === currentFilter);
    }

    if (articles.length === 0) {
        const emptyMsg = typeof t === 'function' ? t('nema_artikala') : 'Nema artikala. Dodajte novi artikal.';
        container.innerHTML = `<p class="empty-message">${emptyMsg}</p>`;
        return;
    }

    // Sortira artikle po nazivu
    articles.sort((a, b) => a.name.localeCompare(b.name));

    let html = '';

    articles.forEach(article => {
        const sectionName = getSectionDisplayName(article.section);
        html += `
            <div class="article-card" data-id="${article.id}">
                <div class="article-header">
                    <div class="article-name">${escapeHtml(article.name)}</div>
                    <span class="article-section-badge ${article.section}">${sectionName}</span>
                </div>
                <div class="article-actions">
                    <button class="action-btn edit-btn" data-id="${article.id}">Izmeni</button>
                    <button class="action-btn delete-btn" data-id="${article.id}">Obriši</button>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;

    // Postavlja event listener-e za dugmiće
    setupArticleActions();
}

/**
 * Postavlja event listener-e za akcije na artiklima
 */
function setupArticleActions() {
    // Dugmići za brisanje
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const articleId = btn.dataset.id;
            const article = getArticleById(articleId);

            if (article && confirm(`Da li ste sigurni da želite da obrišete artikal "${article.name}"?`)) {
                const result = deleteArticle(articleId);

                if (result.success) {
                    renderArticles();
                } else {
                    alert(result.message);
                }
            }
        });
    });

    // Dugmići za izmenu
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const articleId = btn.dataset.id;
            const article = getArticleById(articleId);

            if (article) {
                editArticle(article);
            }
        });
    });
}

/**
 * Omogućava izmenu artikla
 * @param {Object} article - Artikal za izmenu
 */
function editArticle(article) {
    const newName = prompt('Unesite novi naziv artikla:', article.name);
    
    if (newName === null) {
        // Korisnik je otkazao
        return;
    }

    if (!newName.trim()) {
        alert('Naziv artikla ne može biti prazan.');
        return;
    }

    const result = updateArticle(article.id, { name: newName.trim() });

    if (result.success) {
        renderArticles();
    } else {
        alert(result.message);
    }
}

/**
 * Escape HTML karaktera za bezbednost
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

