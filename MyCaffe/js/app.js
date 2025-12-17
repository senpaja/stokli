/**
 * APP.JS
 * 
 * Glavna logika aplikacije koja povezuje sve module.
 * Refaktorisano za novi kompaktan UI sa kartičnim prikazom artikala.
 */

// Trenutno aktivna sekcija
let currentSection = 'pice';

/**
 * Inicijalizacija aplikacije
 */
function init() {
    // Proverava autentifikaciju
    if (!requireAuth()) {
        return;
    }

    // Postavlja language toggle
    const languageToggle = document.getElementById('language-toggle');
    if (languageToggle) {
        languageToggle.addEventListener('click', () => {
            if (typeof toggleLanguage === 'function') {
                toggleLanguage();
                // Osvežava poruku kada se promeni jezik
                updateMessagePreview();
            }
        });
    }

    // Postavlja impersonation banner ako je potrebno
    setupImpersonationBanner();

    // Postavlja tabove za sekcije
    setupTabs();
    
    // Postavlja formu za dodavanje novog artikla
    setupAddArticleForm();
    
    // Renderuje artikle
    renderArticles();
    
    // Postavlja kontrolne dugmiće
    setupCartControls();
    
    // Postavlja dugmiće za slanje
    setupSendButtons();
    
    // Postavlja dodatne funkcionalnosti
    setupTemplatesAndHistory();
    setupInfoSection();
    
    // Renderuje korpu
    renderCart();
    
    // Postavlja keyboard shortcuts
    setupKeyboardShortcuts();
    
    // Osvežava kada se promeni jezik
    document.addEventListener('languageChanged', () => {
        renderArticles();
        renderCart();
        updateMessagePreview();
    });
}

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
 * Postavlja tabove za sekcije (Piće, Hrana, Ostalo)
 */
function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Uklanja aktivnu klasu sa svih tabova
            tabButtons.forEach(b => b.classList.remove('active'));
            // Dodaje aktivnu klasu na kliknuti tab
            btn.classList.add('active');
            
            // Menja trenutnu sekciju
            currentSection = btn.dataset.section;
            
            // Osvežava prikaz artikala
            renderArticles();
        });
    });
}

/**
 * Postavlja formu za dodavanje novog artikla
 */
function setupAddArticleForm() {
    const addBtn = document.getElementById('add-article-btn');
    const input = document.getElementById('new-article-input');

    addBtn.addEventListener('click', () => {
        addNewArticle();
    });

    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addNewArticle();
        }
    });
}

/**
 * Dodaje novi artikal u sistem
 */
function addNewArticle() {
    const input = document.getElementById('new-article-input');
    const articleName = input.value.trim();

    // Validacija
    if (!articleName) {
        if (typeof showError === 'function') {
            showError('Molimo unesite naziv artikla.');
        } else {
            alert('Molimo unesite naziv artikla.');
        }
        input.focus();
        return;
    }

    const result = createArticle(articleName, currentSection);

    if (result.success) {
        input.value = '';
        input.focus(); // Fokus ostaje na input-u za brz unos
        renderArticles();
        
        if (typeof showSuccess === 'function') {
            showSuccess('Artikal je uspešno dodat');
        }
    } else {
        if (typeof showError === 'function') {
            showError(result.message);
        } else {
            alert(result.message);
        }
    }
}

/**
 * Renderuje artikle po sekcijama
 */
function renderArticles() {
    const container = document.getElementById('articles-list');
    const allArticles = getAllArticles();
    
    // Filtrira artikle po trenutnoj sekciji
    const sectionArticles = allArticles.filter(article => article.section === currentSection);
    
    if (sectionArticles.length === 0) {
        const sectionName = typeof getSectionDisplayName === 'function' ? getSectionDisplayName(currentSection) : currentSection;
        const noArticlesMsg = typeof t === 'function' ? t('nema_artikala_u_sekciji') : `Nema artikala u sekciji "${sectionName}".`;
        const addNewMsg = typeof t === 'function' ? t('dodajte_novi_artikal_iznad') : 'Dodajte novi artikal iznad.';
        container.innerHTML = `
            <div class="empty-articles">
                <p>${noArticlesMsg}</p>
                <p>${addNewMsg}</p>
            </div>
        `;
        return;
    }

    // Sortira artikle po nazivu
    sectionArticles.sort((a, b) => a.name.localeCompare(b.name));

    let html = `
        <div class="article-section-group">
            <div class="section-title">${getSectionDisplayName(currentSection)}</div>
    `;

    sectionArticles.forEach(article => {
        html += `
            <div class="article-card" data-id="${article.id}">
                <div class="article-info">
                    <span class="article-name">${escapeHtml(article.name)}</span>
                </div>
                <div class="article-actions">
                    <input 
                        type="number" 
                        min="1" 
                        value="1" 
                        class="quantity-input-small" 
                        data-article-id="${article.id}"
                        id="qty-${article.id}"
                    >
                    <button 
                        class="add-to-cart-btn" 
                        data-article-id="${article.id}"
                        data-article-name="${escapeHtml(article.name)}"
                    >
                        + ${typeof t === 'function' ? t('dodaj') : 'Dodaj'}
                    </button>
                    ${(isAdmin() || isImpersonating()) ? `
                        <button 
                            class="edit-article-btn" 
                            data-article-id="${article.id}"
                            title="Izmeni artikal"
                        >
                            ✏️
                        </button>
                        <button 
                            class="delete-article-btn" 
                            data-article-id="${article.id}"
                            title="Obriši artikal"
                        >
                            🗑️
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    });

    html += `</div>`;
    container.innerHTML = html;

    // Postavlja event listener-e za dugmiće
    setupArticleActions();
}

/**
 * Postavlja event listener-e za akcije na artiklima
 */
function setupArticleActions() {
    // Dugmići za dodavanje u korpu
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const articleId = btn.dataset.articleId;
            const articleName = btn.dataset.articleName;
            const quantityInput = document.getElementById(`qty-${articleId}`);
            const quantity = parseInt(quantityInput.value) || 1;

            // Validacija količine
            if (!quantity || quantity < 1) {
                if (typeof showError === 'function') {
                    showError('Količina mora biti veća od 0.');
                } else {
                    alert('Količina mora biti veća od 0.');
                }
                quantityInput.value = 1;
                quantityInput.focus();
                return;
            }

            try {
                addToCart(articleName, quantity, currentSection);
                renderCart();
                
                // Vizuelna povratna informacija
                const addedText = typeof t === 'function' ? t('dodato') : 'Dodato';
                const addText = typeof t === 'function' ? t('dodaj') : 'Dodaj';
                btn.textContent = `✓ ${addedText}`;
                btn.style.background = '#2ed573';
                setTimeout(() => {
                    btn.textContent = `+ ${addText}`;
                    btn.style.background = '';
                }, 1000);
                
                // Resetuje količinu na 1 za sledeći unos
                quantityInput.value = 1;
                quantityInput.focus(); // Fokus ostaje na input-u za brz rad
                
                if (typeof showSuccess === 'function') {
                    showSuccess(`${articleName} dodato u korpu`);
                }
            } catch (error) {
                if (typeof showError === 'function') {
                    showError(error.message);
                } else {
                    alert(error.message);
                }
            }
        });
    });

    // Dugmići za izmenu artikla
    document.querySelectorAll('.edit-article-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const articleId = btn.dataset.articleId;
            const article = getArticleById(articleId);
            
            if (article) {
                const newName = prompt('Unesite novi naziv artikla:', article.name);
                
                if (newName !== null && newName.trim()) {
                    const result = updateArticle(articleId, { name: newName.trim() });
                    
                    if (result.success) {
                        renderArticles();
                    } else {
                        alert(result.message);
                    }
                }
            }
        });
    });

    // Dugmići za brisanje artikla (samo admin)
    document.querySelectorAll('.delete-article-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            // Proverava permissions
            const currentUser = getCurrentUser();
            if (!currentUser || (currentUser.role !== 'admin' && !isImpersonating())) {
                if (typeof showError === 'function') {
                    showError('Nemate dozvolu za brisanje artikala. Samo admin može brisati artikle.');
                } else {
                    alert('Nemate dozvolu za brisanje artikala. Samo admin može brisati artikle.');
                }
                return;
            }

            const articleId = btn.dataset.articleId;
            const article = getArticleById(articleId);
            
            if (article && confirm(`Da li ste sigurni da želite da obrišete artikal "${article.name}"?`)) {
                const result = deleteArticle(articleId);
                
                if (result.success) {
                    renderArticles();
                    if (typeof showSuccess === 'function') {
                        showSuccess('Artikal je obrisan');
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

    // Enter za brzo dodavanje
    document.querySelectorAll('.quantity-input-small').forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const articleId = input.dataset.articleId;
                const addBtn = document.querySelector(`.add-to-cart-btn[data-article-id="${articleId}"]`);
                if (addBtn) {
                    addBtn.click();
                }
            }
        });
    });
}

/**
 * Renderuje korpu sa svim artiklima
 */
function renderCart() {
    const cartContainer = document.getElementById('cart-container');
    const clearBtn = document.getElementById('clear-cart-btn');
    
    if (isCartEmpty()) {
        const emptyCartMsg = typeof t === 'function' ? t('korpa_je_prazna') : 'Korpa je prazna.<br>Dodajte artikle sa leve strane.';
        cartContainer.innerHTML = `<p class="empty-cart">${emptyCartMsg}</p>`;
        clearBtn.style.display = 'none';
        return;
    }
    
    clearBtn.style.display = 'block';
    
    // Postavlja event listener za brisanje cele korpe
    clearBtn.onclick = () => {
        const confirmMsg = typeof t === 'function' ? t('da_li_ste_sigurni_da_zelite_da_obrisete_sve_iz_korpe') : 'Da li ste sigurni da želite da obrišete sve iz korpe?';
        if (confirm(confirmMsg)) {
            clearCart();
            renderCart();
            updateMessagePreview();
        }
    };
    
    const cartBySections = getCartBySections();
    const sections = ['pice', 'hrana', 'ostalo'];
    
    let html = '';
    
    sections.forEach(section => {
        const items = cartBySections[section] || [];
        
        if (items && items.length > 0) {
            const sectionName = getSectionDisplayName(section);
            html += `<div class="cart-group">`;
            html += `<div class="cart-group-title">${sectionName}</div>`;
            
            items.forEach(item => {
                html += `
                    <div class="cart-item" data-id="${item.id}">
                        <div class="item-info">
                            <div class="item-name">${escapeHtml(item.name)}</div>
                            <div class="item-section">${sectionName}</div>
                        </div>
                        <div class="item-controls">
                            <div class="quantity-control">
                                <button class="quantity-btn decrease-btn" data-id="${item.id}">-</button>
                                <span class="quantity-value">${item.quantity}</span>
                                <button class="quantity-btn increase-btn" data-id="${item.id}">+</button>
                            </div>
                            <button class="remove-btn" data-id="${item.id}">${typeof t === 'function' ? t('obrisi') : 'Obriši'}</button>
                        </div>
                    </div>
                `;
            });
            
            html += `</div>`;
        }
    });
    
    cartContainer.innerHTML = html;
    
    // Osvežava kontrolne dugmiće
    setupCartControls();
    
    // Osvežava preview poruke
    updateMessagePreview();
}

/**
 * Postavlja kontrolne dugmiće u korpi (izmena količine, brisanje)
 */
function setupCartControls() {
    // Dugmići za smanjenje količine
    document.querySelectorAll('.decrease-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            const item = getCart().find(i => i.id === id);
            if (item) {
                updateCartQuantity(id, item.quantity - 1);
                renderCart();
            }
        });
    });
    
    // Dugmići za povećanje količine
    document.querySelectorAll('.increase-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            const item = getCart().find(i => i.id === id);
            if (item) {
                updateCartQuantity(id, item.quantity + 1);
                renderCart();
            }
        });
    });
    
    // Dugmići za brisanje
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            removeFromCart(id);
            renderCart();
        });
    });
}

/**
 * Osvežava preview poruke
 */
function updateMessagePreview() {
    const preview = document.getElementById('message-preview');
    const cartBySections = getCartBySections();
    
    // Uzima dodatne opcije
    const priority = document.getElementById('priority-select')?.value || 'STANDARD';
    
    // Uzima lokal iz korisničkog profila
    const currentUser = getCurrentUser();
    const localName = currentUser?.localName || '';
    
    const message = generateMessage(cartBySections, {
        priority: priority,
        localName: localName
    });
    
    if (message) {
        preview.textContent = message;
        preview.classList.add('show');
    } else {
        preview.classList.remove('show');
    }
}

/**
 * Postavlja sekciju sa dodatnim informacijama (prioritet)
 */
function setupInfoSection() {
    // Osvežava preview kada se promene vrednosti
    const prioritySelect = document.getElementById('priority-select');
    
    if (prioritySelect) {
        prioritySelect.addEventListener('change', updateMessagePreview);
    }
}

/**
 * Postavlja funkcionalnosti za šablone i istoriju
 */
function setupTemplatesAndHistory() {
    // Sačuvaj kao šablon
    const saveTemplateBtn = document.getElementById('save-template-btn');
    if (saveTemplateBtn) {
        saveTemplateBtn.addEventListener('click', () => {
            if (isCartEmpty()) {
                if (typeof showError === 'function') {
                    showError('Korpa je prazna. Dodajte artikle pre kreiranja šablona.');
                } else {
                    alert('Korpa je prazna. Dodajte artikle pre kreiranja šablona.');
                }
                return;
            }
            
            const templateName = prompt('Unesite naziv šablona:');
            if (templateName && templateName.trim()) {
                const result = createTemplate(templateName.trim());
                if (result.success) {
                    if (typeof showSuccess === 'function') {
                        showSuccess('Šablon je uspešno kreiran');
                    } else {
                        alert('Šablon je uspešno kreiran');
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
    }
    
    // Učitaj šablon
    const loadTemplateBtn = document.getElementById('load-template-btn');
    if (loadTemplateBtn) {
        loadTemplateBtn.addEventListener('click', () => {
            const templates = getTemplates();
            const currentUser = getCurrentUser();
            const userTemplates = currentUser ? getTemplatesByUser(currentUser.id) : templates;
            
            if (userTemplates.length === 0) {
                if (typeof showInfo === 'function') {
                    showInfo('Nemate sačuvanih šablona');
                } else {
                    alert('Nemate sačuvanih šablona');
                }
                return;
            }
            
            const templateNames = userTemplates.map(t => t.name).join('\n');
            const selectedName = prompt(`Izaberite šablon:\n\n${templateNames}`);
            
            if (selectedName) {
                const template = userTemplates.find(t => t.name.toLowerCase() === selectedName.toLowerCase().trim());
                if (template) {
                    const result = loadTemplate(template.id);
                    if (result.success) {
                        renderCart();
                        if (typeof showSuccess === 'function') {
                            showSuccess(result.message);
                        } else {
                            alert(result.message);
                        }
                    } else {
                        if (typeof showError === 'function') {
                            showError(result.message);
                        } else {
                            alert(result.message);
                        }
                    }
                } else {
                    if (typeof showError === 'function') {
                        showError('Šablon nije pronađen');
                    } else {
                        alert('Šablon nije pronađen');
                    }
                }
            }
        });
    }
    
    // Pregled istorije
    const viewHistoryBtn = document.getElementById('view-history-btn');
    if (viewHistoryBtn) {
        viewHistoryBtn.addEventListener('click', () => {
            window.location.href = 'history.html';
        });
    }
    
    // Sačuvaj trebovanje
    const saveTrebovanjeBtn = document.getElementById('save-trebovanje-btn');
    if (saveTrebovanjeBtn) {
        saveTrebovanjeBtn.addEventListener('click', () => {
            if (isCartEmpty()) {
                if (typeof showError === 'function') {
                    showError('Korpa je prazna. Dodajte artikle pre čuvanja.');
                } else {
                    alert('Korpa je prazna. Dodajte artikle pre čuvanja.');
                }
                return;
            }
            
            const priority = document.getElementById('priority-select')?.value || 'STANDARD';
            const currentUser = getCurrentUser();
            const localName = currentUser?.localName || '';
            
            const result = saveTrebovanje({
                priority: priority,
                localName: localName
            });
            
            if (result.success) {
                if (typeof showSuccess === 'function') {
                    showSuccess('Trebovanje je sačuvano');
                } else {
                    alert('Trebovanje je sačuvano');
                }
            } else {
                if (typeof showError === 'function') {
                    showError(result.message);
                } else {
                    alert(result.message);
                }
            }
        });
    }
}

/**
 * Postavlja keyboard shortcuts
 */
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + S za čuvanje trebovanja
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            const saveBtn = document.getElementById('save-trebovanje-btn');
            if (saveBtn) {
                saveBtn.click();
            }
        }
        
        // Ctrl/Cmd + C za kopiranje (kada je korpa fokusirana)
        if ((e.ctrlKey || e.metaKey) && e.key === 'c' && !e.target.matches('input, textarea')) {
            const copyBtn = document.getElementById('copy-btn');
            if (copyBtn && !isCartEmpty()) {
                e.preventDefault();
                copyBtn.click();
            }
        }
        
        // Escape za brisanje fokusa
        if (e.key === 'Escape') {
            const activeElement = document.activeElement;
            if (activeElement && activeElement.blur) {
                activeElement.blur();
            }
        }
    });
    
    // Tab navigacija - fokus ostaje na input poljima
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            // Omogućava normalnu Tab navigaciju
            // Fokus automatski ide na sledeći input
        }
    });
}

/**
 * Postavlja dugmiće za slanje trebovanja
 */
function setupSendButtons() {
    const copyBtn = document.getElementById('copy-btn');
    const whatsappBtn = document.getElementById('whatsapp-btn');
    const viberBtn = document.getElementById('viber-btn');
    
    // Kopiranje u clipboard sa safety proverama
    copyBtn.addEventListener('click', async () => {
        const cart = getCart();
        
        // Validacija korpe
        const cartValidation = validateCart(cart);
        if (cartValidation.isEmpty || !cartValidation.isValid) {
            if (typeof showError === 'function') {
                showError(cartValidation.message);
            } else {
                alert(cartValidation.message);
            }
            return;
        }
        
        // Provera duplikata
        const duplicateCheck = checkDuplicateTrebovanje(cart);
        if (duplicateCheck.isDuplicate) {
            if (typeof showWarning === 'function') {
                showWarning(duplicateCheck.message);
            } else {
                if (!confirm(duplicateCheck.message + '\n\nDa li želite da nastavite?')) {
                    return;
                }
            }
        }
        
        const cartBySections = getCartBySections();
        const priority = document.getElementById('priority-select')?.value || 'STANDARD';
        const currentUser = getCurrentUser();
        const localName = currentUser?.localName || '';
        
        const message = generateMessage(cartBySections, {
            priority: priority,
            localName: localName
        });
        
        const success = await copyToClipboard(message);
        
        if (success) {
            // Vizuelna povratna informacija
            const originalText = copyBtn.textContent;
            copyBtn.textContent = '✓ Kopirano!';
            copyBtn.style.background = '#2ed573';
            
            setTimeout(() => {
                copyBtn.textContent = originalText;
                copyBtn.style.background = '';
            }, 2000);
            
            // Beleži slanje u analitiku
            if (typeof trackTrebovanje === 'function') {
                trackTrebovanje({
                    priority: priority,
                    localName: localName,
                    items: cart
                });
            }
            
            // Loguje akciju
            if (typeof logAction === 'function' && window.AUDIT_ACTIONS) {
                logAction(AUDIT_ACTIONS.TREBOVANJE_SEND, {
                    method: 'copy',
                    itemCount: cart.length
                });
            }
            
            // Beleži pokušaj slanja (opciono)
            if (typeof recordSendAttempt === 'function') {
                recordSendAttempt(cart);
            }
            
            if (typeof showSuccess === 'function') {
                showSuccess('Tekst je kopiran u clipboard');
            }
        } else {
            if (typeof showError === 'function') {
                showError('Greška pri kopiranju. Molimo pokušajte ponovo.');
            } else {
                alert('Greška pri kopiranju. Molimo pokušajte ponovo.');
            }
        }
    });
    
    // Slanje preko WhatsApp-a sa safety proverama
    whatsappBtn.addEventListener('click', () => {
        const cart = getCart();
        
        // Validacija korpe
        if (typeof validateCart === 'function') {
            const cartValidation = validateCart(cart);
            if (cartValidation.isEmpty || cartValidation.isValid === false) {
                const errorMsg = cartValidation.message || 'Korpa je prazna ili ima nevažeće podatke.';
                if (typeof showError === 'function') {
                    showError(errorMsg);
                } else {
                    alert(errorMsg);
                }
                return;
            }
        } else {
            // Fallback validacija
            if (isCartEmpty()) {
                if (typeof showError === 'function') {
                    showError('Korpa je prazna. Dodajte artikle pre slanja.');
                } else {
                    alert('Korpa je prazna. Dodajte artikle pre slanja.');
                }
                return;
            }
        }
        
        // Rate limit provera (opciono)
        if (typeof checkRateLimit === 'function') {
            const rateLimitCheck = checkRateLimit();
            if (!rateLimitCheck.allowed) {
                if (typeof showWarning === 'function') {
                    showWarning(rateLimitCheck.message);
                } else {
                    alert(rateLimitCheck.message);
                }
                return;
            }
        }
        
        // Provera duplikata (opciono)
        if (typeof checkDuplicateTrebovanje === 'function') {
            const duplicateCheck = checkDuplicateTrebovanje(cart);
            if (duplicateCheck.isDuplicate) {
                if (typeof showWarning === 'function') {
                    showWarning(duplicateCheck.message);
                } else {
                    if (!confirm(duplicateCheck.message + '\n\nDa li želite da nastavite?')) {
                        return;
                    }
                }
            }
        }
        
        // Confirmation dialog
        const priority = document.getElementById('priority-select')?.value || 'STANDARD';
        const priorityDisplay = priority === 'HITNO' ? '🚨 HITNO' : priority === 'NISKI' ? '⚪ Niski prioritet' : 'Standard';
        const confirmMessage = `Da li ste sigurni da želite da pošaljete trebovanje?\n\nPrioritet: ${priorityDisplay}\nBroj artikala: ${cart.length}`;
        
        if (!confirm(confirmMessage)) {
            return;
        }
        
        const cartBySections = getCartBySections();
        const currentUser = getCurrentUser();
        const localName = currentUser?.localName || '';
        
        const message = generateMessage(cartBySections, {
            priority: priority,
            localName: localName
        });
        
        openWhatsApp(message);
        
        // Beleži slanje u analitiku
        if (typeof trackTrebovanje === 'function') {
            trackTrebovanje({
                priority: priority,
                localName: localName,
                items: cart
            });
        }
        
        // Loguje akciju
        if (typeof logAction === 'function' && window.AUDIT_ACTIONS) {
            logAction(AUDIT_ACTIONS.TREBOVANJE_SEND, {
                method: 'whatsapp',
                itemCount: cart.length
            });
        }
        
        // Beleži pokušaj slanja i resetuje rate limit
        recordSendAttempt(cart);
        resetRateLimit();
        
        if (typeof showSuccess === 'function') {
            showSuccess('Trebovanje je poslato preko WhatsApp-a');
        }
    });
    
    // Slanje preko Viber-a sa safety proverama
    viberBtn.addEventListener('click', () => {
        const cart = getCart();
        
        // Validacija korpe
        if (typeof validateCart === 'function') {
            const cartValidation = validateCart(cart);
            if (cartValidation.isEmpty || cartValidation.isValid === false) {
                const errorMsg = cartValidation.message || 'Korpa je prazna ili ima nevažeće podatke.';
                if (typeof showError === 'function') {
                    showError(errorMsg);
                } else {
                    alert(errorMsg);
                }
                return;
            }
        } else {
            // Fallback validacija
            if (isCartEmpty()) {
                if (typeof showError === 'function') {
                    showError('Korpa je prazna. Dodajte artikle pre slanja.');
                } else {
                    alert('Korpa je prazna. Dodajte artikle pre slanja.');
                }
                return;
            }
        }
        
        // Rate limit provera (opciono)
        if (typeof checkRateLimit === 'function') {
            const rateLimitCheck = checkRateLimit();
            if (!rateLimitCheck.allowed) {
                if (typeof showWarning === 'function') {
                    showWarning(rateLimitCheck.message);
                } else {
                    alert(rateLimitCheck.message);
                }
                return;
            }
        }
        
        // Provera duplikata (opciono)
        if (typeof checkDuplicateTrebovanje === 'function') {
            const duplicateCheck = checkDuplicateTrebovanje(cart);
            if (duplicateCheck.isDuplicate) {
                if (typeof showWarning === 'function') {
                    showWarning(duplicateCheck.message);
                } else {
                    if (!confirm(duplicateCheck.message + '\n\nDa li želite da nastavite?')) {
                        return;
                    }
                }
            }
        }
        
        // Confirmation dialog
        const priority = document.getElementById('priority-select')?.value || 'STANDARD';
        const priorityDisplay = priority === 'HITNO' ? '🚨 HITNO' : priority === 'NISKI' ? '⚪ Niski prioritet' : 'Standard';
        const confirmMessage = `Da li ste sigurni da želite da pošaljete trebovanje?\n\nPrioritet: ${priorityDisplay}\nBroj artikala: ${cart.length}`;
        
        if (!confirm(confirmMessage)) {
            return;
        }
        
        const cartBySections = getCartBySections();
        const currentUser = getCurrentUser();
        const localName = currentUser?.localName || '';
        
        const message = generateMessage(cartBySections, {
            priority: priority,
            localName: localName
        });
        
        openViber(message);
        
        // Beleži slanje u analitiku
        if (typeof trackTrebovanje === 'function') {
            trackTrebovanje({
                priority: priority,
                localName: localName,
                items: cart
            });
        }
        
        // Loguje akciju
        if (typeof logAction === 'function' && window.AUDIT_ACTIONS) {
            logAction(AUDIT_ACTIONS.TREBOVANJE_SEND, {
                method: 'viber',
                itemCount: cart.length
            });
        }
        
        // Beleži pokušaj slanja i resetuje rate limit (opciono)
        if (typeof recordSendAttempt === 'function') {
            recordSendAttempt(cart);
        }
        if (typeof resetRateLimit === 'function') {
            resetRateLimit();
        }
        
        if (typeof showSuccess === 'function') {
            showSuccess('Trebovanje je poslato preko Viber-a');
        }
    });
}

/**
 * Escape HTML karaktera za bezbednost
 * @param {string} text - Tekst za escape-ovanje
 * @returns {string} - Escape-ovan tekst
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Pokreće aplikaciju kada se stranica učita
document.addEventListener('DOMContentLoaded', init);

