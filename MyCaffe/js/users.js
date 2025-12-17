/**
 * USERS.JS
 * 
 * Logika za stranicu upravljanja korisnicima.
 * Dostupna samo admin korisnicima.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Proverava autentifikaciju i admin prava
    if (!requireAuth()) {
        return;
    }

    if (!requireAdmin()) {
        const message = typeof t === 'function' ? t('nemate_dozvolu') : 'Nemate dozvolu za pristup ovoj stranici.';
        alert(message);
        window.location.href = 'dashboard.html';
        return;
    }

    setupAddForm();
    renderUsers();
    
    // Osvežava kada se promeni jezik
    document.addEventListener('languageChanged', () => {
        renderUsers();
    });
});

/**
 * Postavlja formu za dodavanje korisnika
 */
function setupAddForm() {
    const form = document.getElementById('add-user-form');
    const usernameInput = document.getElementById('user-username');
    const passwordInput = document.getElementById('user-password');
    const roleSelect = document.getElementById('user-role');
    const errorMessage = document.getElementById('form-error');
    const successMessage = document.getElementById('form-success');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        const role = roleSelect.value;
        const localName = document.getElementById('user-local')?.value.trim() || '';

        // Sakriva prethodne poruke
        errorMessage.style.display = 'none';
        successMessage.style.display = 'none';

        // Kreira korisnika
        const result = createUser(username, password, role, localName);

        if (result.success) {
            // Uspešno dodato
            successMessage.textContent = result.message;
            successMessage.style.display = 'block';

            // Resetuje formu
            form.reset();
            usernameInput.focus();

            // Osvežava listu korisnika
            renderUsers();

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
 * Renderuje korisnike
 */
function renderUsers() {
    const container = document.getElementById('users-container');
    const users = getAllUsers();
    const currentUser = getCurrentUser();

    if (users.length === 0) {
        const message = typeof t === 'function' ? t('nema_korisnika') : 'Nema korisnika.';
        container.innerHTML = `<p class="empty-message">${message}</p>`;
        return;
    }

    let html = '';

    users.forEach(user => {
        const isCurrentUser = currentUser && currentUser.id === user.id;
        const currentLanguage = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'sr';
        const localeMap = { 'sr': 'sr-RS', 'en': 'en-US', 'de': 'de-DE' };
        const locale = localeMap[currentLanguage] || 'sr-RS';
        const createdDate = new Date(user.createdAt).toLocaleDateString(locale);

        html += `
            <div class="user-card" data-id="${user.id}">
                <div class="user-header">
                    <div class="user-info">
                        <div class="user-name">${escapeHtml(user.username)}</div>
                        <span class="user-role-badge ${user.role}">${typeof t === 'function' ? (user.role === 'admin' ? t('admin') : t('zaposleni')) : (user.role === 'admin' ? 'Admin' : 'Zaposleni')}</span>
                        ${user.localName ? `<div class="user-local" style="font-size: 12px; color: #667eea; margin-top: 4px;">🏢 ${escapeHtml(user.localName)}</div>` : ''}
                        <div class="user-created">${typeof t === 'function' ? t('kreiran') : 'Kreiran'}: ${createdDate}</div>
                    </div>
                    <div class="user-actions">
                        ${user.role === 'zaposleni' && !isCurrentUser ? `
                            <button class="action-btn impersonate-btn" data-id="${user.id}" title="${typeof t === 'function' ? t('udji_u_nalog') : 'Uđi u nalog zaposlenog'}">
                                👤 ${typeof t === 'function' ? t('pregledaj_kao') : 'Pregledaj kao'}
                            </button>
                        ` : ''}
                        <button class="action-btn change-password-btn" data-id="${user.id}">${typeof t === 'function' ? t('promeni_lozinku') : 'Promeni lozinku'}</button>
                        ${!isCurrentUser ? `
                            <button class="action-btn change-local-btn" data-id="${user.id}">${typeof t === 'function' ? t('promeni_lokal') : 'Promeni lokal'}</button>
                            <button class="action-btn change-role-btn" data-id="${user.id}">${typeof t === 'function' ? t('promeni_ulogu') : 'Promeni ulogu'}</button>
                            <button class="action-btn delete-btn" data-id="${user.id}">${typeof t === 'function' ? t('obrisi') : 'Obriši'}</button>
                        ` : ''}
                    </div>
                </div>
                ${user.role === 'zaposleni' ? `
                    <div class="user-permissions">
                        <div class="permissions-header">
                            <h4>${typeof t === 'function' ? t('permisije') : 'Permisije'}</h4>
                        </div>
                        <div class="permissions-list">
                            ${renderUserPermissions(user)}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    });

    container.innerHTML = html;

    // Postavlja event listener-e za dugmiće
    setupUserActions();
    setupPermissionToggles();
}

/**
 * Renderuje permisije korisnika
 */
function renderUserPermissions(user) {
    const permissions = getAvailablePermissions();
    let html = '';

    permissions.forEach(perm => {
        const hasPerm = user.permissions && user.permissions[perm.key] === true;
        // Pokušaj da nađeš prevod, ako ne postoji, formatiraj ključ
        let permName = typeof t === 'function' ? t(perm.key + '_name') : null;
        if (!permName) {
            permName = perm.name || perm.key
                .split('_')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
        }
        
        let permDesc = typeof t === 'function' ? t(perm.key + '_desc') : null;
        if (!permDesc) {
            permDesc = perm.description || '';
        }

        html += `
            <div class="permission-item">
                <label class="permission-toggle">
                    <input 
                        type="checkbox" 
                        class="permission-checkbox" 
                        data-user-id="${user.id}" 
                        data-permission="${perm.key}"
                        ${hasPerm ? 'checked' : ''}
                    >
                    <span class="permission-label">
                        <span class="permission-name">${permName}</span>
                        <span class="permission-desc" title="${permDesc}">${permDesc}</span>
                    </span>
                </label>
            </div>
        `;
    });

    return html;
}

/**
 * Postavlja event listenere za toggle permisija
 */
function setupPermissionToggles() {
    document.querySelectorAll('.permission-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const userId = e.target.dataset.userId;
            const permission = e.target.dataset.permission;
            const value = e.target.checked;

            const result = setUserPermission(userId, permission, value);

            if (result.success) {
                // Toast notifikacija
                if (typeof showSuccess === 'function') {
                    showSuccess(result.message);
                } else {
                    alert(result.message);
                }

                // Osveži listu korisnika da se vidi promena
                renderUsers();
            } else {
                // Vrati checkbox na staru vrednost
                e.target.checked = !value;
                
                if (typeof showError === 'function') {
                    showError(result.message);
                } else {
                    alert(result.message);
                }
            }
        });
    });
}

/**
 * Postavlja event listener-e za akcije na korisnicima
 */
function setupUserActions() {
    // Dugmići za impersonation
    document.querySelectorAll('.impersonate-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const userId = btn.dataset.id;
            const users = getAllUsers();
            const user = users.find(u => u.id === userId);

            if (user && user.role === 'zaposleni') {
                const confirmMessage = `Da li želite da uđete u nalog korisnika "${user.username}"?\n\nVidećete aplikaciju tačno kako je vidi zaposleni.`;
                
                if (confirm(confirmMessage)) {
                    const result = startImpersonation(userId);
                    
                    if (result.success) {
                        // Preusmerava na trebovanje stranicu
                        window.location.href = 'index.html';
                    } else {
                        alert(result.message);
                    }
                }
            }
        });
    });

    // Dugmići za brisanje
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const userId = btn.dataset.id;
            const users = getAllUsers();
            const user = users.find(u => u.id === userId);

            if (user && confirm(`Da li ste sigurni da želite da obrišete korisnika "${user.username}"?`)) {
                const result = deleteUser(userId);

                if (result.success) {
                    renderUsers();
                    alert(result.message);
                } else {
                    alert(result.message);
                }
            }
        });
    });

    // Dugmići za promenu lozinke
    document.querySelectorAll('.change-password-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const userId = btn.dataset.id;
            const newPassword = prompt('Unesite novu lozinku (minimum 4 karaktera):');

            if (newPassword === null) {
                return;
            }

            if (newPassword.length < 4) {
                alert('Lozinka mora imati najmanje 4 karaktera.');
                return;
            }

            const result = changeUserPassword(userId, newPassword);

            if (result.success) {
                alert(result.message);
            } else {
                alert(result.message);
            }
        });
    });

    // Dugmići za promenu lokala
    document.querySelectorAll('.change-local-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const userId = btn.dataset.id;
            const users = getAllUsers();
            const user = users.find(u => u.id === userId);

            if (user) {
                const currentLocal = user.localName || '';
                const newLocal = prompt('Unesite novi naziv lokala:', currentLocal);

                if (newLocal !== null) {
                    const result = changeUserLocal(userId, newLocal);

                    if (result.success) {
                        renderUsers();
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
                }
            }
        });
    });

    // Dugmići za promenu uloge
    document.querySelectorAll('.change-role-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const userId = btn.dataset.id;
            const users = getAllUsers();
            const user = users.find(u => u.id === userId);

            if (user) {
                const newRole = user.role === 'admin' ? 'zaposleni' : 'admin';
                const confirmMessage = `Da li želite da promenite ulogu korisnika "${user.username}" na "${newRole === 'admin' ? 'Admin' : 'Zaposleni'}"?`;

                if (confirm(confirmMessage)) {
                    const result = changeUserRole(userId, newRole);

                    if (result.success) {
                        renderUsers();
                        alert(result.message);
                    } else {
                        alert(result.message);
                    }
                }
            }
        });
    });
}

/**
 * Escape HTML karaktera za bezbednost
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

