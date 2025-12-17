# Kafić Aplikacija - Modul Trebovanje

Modularna aplikacija za lakši rad kafića sa fokusom na modul **TREBOVANJE**.

## 🚀 Pokretanje aplikacije

1. Otvorite `login.html` u pretraživaču
2. Prijavite se sa default nalogom:
   - **Korisničko ime:** `admin`
   - **Lozinka:** `admin123`

## 📋 Funkcionalnosti

### Autentifikacija
- ✅ Login sistem sa sesijom
- ✅ Zaštita svih stranica (samo ulogovani korisnici)
- ✅ Automatsko preusmeravanje na login ako niste ulogovani
- ✅ Sesija traje 24 sata

### Upravljanje korisnicima (Admin)
- ✅ Kreiranje novih korisnika
- ✅ Brisanje korisnika
- ✅ Promena lozinke korisnika
- ✅ Promena uloge korisnika (admin/zaposleni)
- ✅ Lista svih korisnika

### Upravljanje artiklima
- ✅ Dinamičko dodavanje artikala
- ✅ Artikli su podeljeni u sekcije: Piće, Hrana, Ostalo
- ✅ Izmena artikala
- ✅ Brisanje artikala
- ✅ Filtriranje po sekcijama

### Trebovanje
- ✅ Unos neograničenog broja artikala
- ✅ Izbor artikla sa liste ili ručni unos
- ✅ Automatsko dodavanje novog artikla ako ne postoji
- ✅ Unos količine
- ✅ Korpa sa grupisanjem po sekcijama
- ✅ Izmena količine artikala u korpi
- ✅ Brisanje artikala iz korpe
- ✅ Generisanje formiranog teksta trebovanja
- ✅ Kopiranje teksta u clipboard
- ✅ Slanje preko WhatsApp-a
- ✅ Slanje preko Viber-a

## 📁 Struktura projekta

```
MyCaffe/
├── index.html              # Stranica za trebovanje
├── login.html              # Login stranica
├── dashboard.html           # Glavni dashboard
├── articles.html            # Upravljanje artiklima
├── users.html               # Upravljanje korisnicima (admin)
├── css/
│   ├── style.css           # Glavni stilovi
│   ├── login.css           # Stilovi za login
│   ├── dashboard.css       # Stilovi za dashboard
│   ├── articles.css        # Stilovi za artikle
│   └── users.css           # Stilovi za korisnike
└── js/
    ├── auth.js             # Autentifikacija i sesija
    ├── login.js            # Logika login stranice
    ├── user.js             # Upravljanje korisnicima
    ├── users.js            # Logika stranice korisnika
    ├── article.js          # Upravljanje artiklima
    ├── articles.js         # Logika stranice artikala
    ├── data.js             # Pristup artiklima po sekcijama
    ├── cart.js             # Logika korpe
    ├── message.js          # Generisanje i slanje poruka
    ├── app.js              # Glavna logika trebovanja
    └── dashboard.js        # Logika dashboard-a
```

## 🔐 Uloge korisnika

### Admin
- Pristup svim modulima
- Kreiranje i brisanje korisnika
- Promena lozinki i uloga korisnika
- Upravljanje artiklima
- Korišćenje trebovanja

### Zaposleni
- Upravljanje artiklima
- Korišćenje trebovanja

## 💾 Čuvanje podataka

Svi podaci se čuvaju u **localStorage** pretraživača:
- `cafe_session` - Sesija korisnika
- `cafe_users` - Lista korisnika
- `cafe_articles` - Lista artikala

## 🔧 Tehnički detalji

- **Vanilla JavaScript** - Bez dodatnih biblioteka
- **Modularna struktura** - Lako proširivo
- **Responsive dizajn** - Prilagođen mobilnim uređajima
- **Session management** - Automatsko upravljanje sesijom
- **Auth guard** - Zaštita svih stranica

## 📝 Napomene

- Default admin nalog se kreira automatski pri prvom pokretanju
- Lozinke se čuvaju hash-ovane (jednostavna implementacija)
- U produkciji preporučeno je koristiti backend sa pravom bazom podataka
- Za produkciju koristiti bcrypt ili slično za hash-ovanje lozinki

## 🎯 Kako koristiti

1. **Prijava:**
   - Otvorite `login.html`
   - Unesite korisničko ime i lozinku
   - Kliknite "Prijavi se"

2. **Dodavanje artikala:**
   - Idite na "Artikli" iz dashboard-a
   - Unesite naziv artikla i izaberite sekciju
   - Kliknite "Dodaj artikal"

3. **Kreiranje trebovanja:**
   - Idite na "Trebovanje" iz dashboard-a
   - Izaberite sekciju (Piće/Hrana/Ostalo)
   - Izaberite artikal sa liste ili unesite ručno
   - Unesite količinu i kliknite "Dodaj u korpu"
   - Kada završite, kliknite na "Kopiraj tekst", "WhatsApp" ili "Viber"

4. **Upravljanje korisnicima (samo admin):**
   - Idite na "Korisnici" iz dashboard-a
   - Dodajte nove korisnike ili upravljajte postojećim

## 🚧 Proširenja

Aplikacija je pripremljena za proširenje sa:
- Modulom za stanje zaliha
- Modulom za rezervacije
- Modulom za račune
- Integracijom sa backend-om

