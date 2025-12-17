/**
 * LOGIN.JS
 * 
 * Logika za login stranicu.
 * Upravlja formom za prijavu i validacijom.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Proverava da li je korisnik već ulogovan
    if (isAuthenticated()) {
        // Preusmerava na dashboard
        window.location.href = 'dashboard.html';
        return;
    }

    // Postavlja language toggle
    const languageToggle = document.getElementById('language-toggle');
    if (languageToggle) {
        languageToggle.addEventListener('click', () => {
            if (typeof toggleLanguage === 'function') {
                toggleLanguage();
            }
        });
    }

    // Ažurira placeholder-e nakon promene jezika
    const updatePlaceholders = () => {
        const usernameInput = document.getElementById('username');
        const passwordInput = document.getElementById('password');
        if (usernameInput && typeof t === 'function') {
            usernameInput.placeholder = t('unesite_korisnicko_ime');
        }
        if (passwordInput && typeof t === 'function') {
            passwordInput.placeholder = t('unesite_lozinku');
        }
    };

    // Osluškuje promene jezika
    document.addEventListener('languageChanged', updatePlaceholders);

    const loginForm = document.getElementById('login-form');
    const errorMessage = document.getElementById('error-message');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');

    // Fokusira se na polje za korisničko ime
    usernameInput.focus();

    // Obrada submit-a forme
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        const submitBtn = document.getElementById('login-submit-btn');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoader = submitBtn.querySelector('.btn-loader');

        // Sakriva prethodnu grešku
        errorMessage.style.display = 'none';

        // Prikazuje loading stanje
        submitBtn.disabled = true;
        if (btnText) btnText.style.opacity = '0';
        if (btnLoader) btnLoader.style.display = 'flex';

        // Simulira malu pauzu za bolji UX (opciono)
        await new Promise(resolve => setTimeout(resolve, 300));

        // Pokušava login
        const result = login(username, password);

        if (result.success) {
            // Uspešan login - preusmerava na dashboard
            window.location.href = 'dashboard.html';
        } else {
            // Sakriva loading stanje
            submitBtn.disabled = false;
            if (btnText) btnText.style.opacity = '1';
            if (btnLoader) btnLoader.style.display = 'none';

            // Prikazuje grešku
            if (typeof t === 'function') {
                errorMessage.textContent = t('pogresno_korisnicko_ime_ili_lozinka');
            } else {
                errorMessage.textContent = result.message;
            }
            errorMessage.style.display = 'block';
            
            // Resetuje polje za lozinku
            passwordInput.value = '';
            passwordInput.focus();
        }
    });

    // Omogućava Enter za submit
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            loginForm.dispatchEvent(new Event('submit'));
        }
    });
});

