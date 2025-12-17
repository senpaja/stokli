/**
 * LANGUAGE.JS
 * 
 * Upravljanje jezicima aplikacije
 * Podržani jezici: srpski, engleski, nemački
 */

const LANGUAGE_STORAGE_KEY = 'stockly_language';
const DEFAULT_LANGUAGE = 'sr';

// Prevodi za sve tekstove u aplikaciji
const translations = {
    sr: {
        // Header i navigacija
        'dashboard': 'Dashboard',
        'trebovanje': 'Trebovanje',
        'artikli': 'Artikli',
        'korisnici': 'Korisnici',
        'analitika': 'Analitika',
        'audit_log': 'Audit Log',
        'istorija': 'Istorija',
        
        // Dashboard
        'pregled': 'Pregled',
        'dobrodosli_nazad': 'Dobrodošli nazad',
        'ukupno_artikala': 'Ukupno artikala',
        'u_sistemu': 'U sistemu',
        'korisnika': 'Korisnika',
        'aktivnih_naloga': 'Aktivnih naloga',
        'trebovanja': 'Trebovanja',
        'ukupno_kreirano': 'Ukupno kreirano',
        'sablona': 'Šablona',
        'sacuvano': 'Sačuvano',
        'brze_akcije': 'Brze akcije',
        'kreiraj_trebovanje': 'Kreiraj trebovanje',
        'dodaj_artikle_i_posalji_narudzbu': 'Dodaj artikle i pošalji narudžbu',
        'upravljaj_artiklima': 'Upravljaj artiklima',
        'dodaj_izmeni_ili_obrisi_artikle': 'Dodaj, izmeni ili obriši artikle',
        'moduli': 'Moduli',
        'kreiraj_i_posalji_narudzbe_artikala': 'Kreiraj i pošalji narudžbe artikala putem WhatsApp-a ili Viber-a',
        'upravljaj_bazom_artikala': 'Upravljaj bazom artikala podeljenih po sekcijama',
        'upravljaj_korisnickim_nalozima': 'Upravljaj korisničkim nalozima i dozvolama',
        'pregled_statistika': 'Pregled statistika i operativnih podataka',
        'istorija_svih_akcija': 'Istorija svih akcija i promena u sistemu',
        
        // Login
        'prijavite_se_na_sistem': 'Prijavite se na sistem',
        'korisnicko_ime': 'Korisničko ime',
        'unesite_korisnicko_ime': 'Unesite korisničko ime',
        'lozinka': 'Lozinka',
        'unesite_lozinku': 'Unesite lozinku',
        'prijavi_se': 'Prijavi se',
        'greska_prijavljivanja': 'Greška pri prijavljivanju',
        'pogresno_korisnicko_ime_ili_lozinka': 'Pogrešno korisničko ime ili lozinka',
        
        // Trebovanje
        'artikli': 'Artikli',
        'pice': 'Piće',
        'hrana': 'Hrana',
        'ostalo': 'Ostalo',
        'dodaj_novi_artikal': 'Dodaj novi artikal',
        'unesite_naziv_artikla': 'Unesite naziv artikla',
        'dodaj': 'Dodaj',
        'korpa': 'Korpa',
        'obrisi_korpu': 'Obriši korpu',
        'korpa_je_prazna': 'Korpa je prazna',
        'dodajte_artikle_u_korpu': 'Dodajte artikle u korpu',
        'prioritet': 'Prioritet',
        'standard': 'Standard',
        'hitno': 'HITNO',
        'niski_prioritet': 'Niski prioritet',
        'sacuvaj_kao_sablon': 'Sačuvaj kao šablon',
        'ucitaj_sablon': 'Učitaj šablon',
        'istorija': 'Istorija',
        'sacuvaj': 'Sačuvaj',
        'kopiraj': 'Kopiraj',
        'odjavi_se': 'Odjavi se',
        'da_li_ste_sigurni_da_zelite_da_se_odjavite': 'Da li ste sigurni da želite da se odjavite?',
        
        // Artikli
        'upravljanje_artiklima': 'Upravljanje Artiklima',
        'nazad': 'Nazad',
        'dodaj_artikal': 'Dodaj artikal',
        'sekcija': 'Sekcija',
        'naziv_artikla': 'Naziv artikla',
        'nema_artikala': 'Nema artikala. Dodajte novi artikal.',
        'dodajte_prvi_artikal': 'Dodajte prvi artikal',
        
        // Korisnici
        'upravljanje_korisnicima': 'Upravljanje Korisnicima',
        'dodaj_korisnika': 'Dodaj korisnika',
        'uloga': 'Uloga',
        'zaposleni': 'Zaposleni',
        'admin': 'Admin',
        'lokal': 'Lokal',
        'nema_korisnika': 'Nema korisnika',
        'lista_korisnika': 'Lista korisnika',
        'naziv_lokala_opciono': 'Naziv lokala (opciono)',
        'ime_lokala_automatski': 'Ime lokala će biti automatski popunjeno u trebovanju',
        'ucitavanje': 'Učitavanje...',
        'istorija_trebovanja': 'Istorija Trebovanja',
        'akcija': 'Akcija',
        'sve_akcije': 'Sve akcije',
        'pretrazi_po_korisniku': 'Pretraži po korisniku',
        'export': 'Export',
        'ukupno_trebovanja': 'Ukupno trebovanja',
        'aktivnih_korisnika': 'Aktivnih korisnika',
        'koriscenja_sablona': 'Korišćenja šablona',
        'statistika_po_korisnicima': 'Statistika po korisnicima',
        'najcesce_narucivani_artikli': 'Najčešće naručivani artikli',
        'statistika_po_prioritetima': 'Statistika po prioritetima',
        'koriscenje_sablona': 'Korišćenje šablona',
        'aktivnost_zadnjih_30_dana': 'Aktivnost (zadnjih 30 dana)',
        
        // Opšte
        'da': 'Da',
        'ne': 'Ne',
        'izmeni': 'Izmeni',
        'obrisi': 'Obriši',
        'ponisti': 'Poništi',
        'potvrdi': 'Potvrdi',
        'greska': 'Greška',
        'uspeh': 'Uspeh',
        'upozorenje': 'Upozorenje',
        
        // Poruka trebovanja
        'trebovanje_naslov': 'TREBOVANJE',
        'lokal_label': 'Lokal:',
        'datum_label': 'Datum:',
        'zaposleni_label': 'Zaposleni:',
        'prioritet_label': 'Prioritet:',
        'sadrzaj_naslov': 'SADRŽAJ',
        'trebovanje_footer': 'Trebovanje generisano putem internog sistema',
        'pice_velika': 'PIĆE',
        'hrana_velika': 'HRANA',
        'ostalo_velika': 'OSTALO',
        'hitno_prioritet': '🚨 HITNO',
        'standard_prioritet': 'Standard',
        'niski_prioritet_poruka': '⚪ Niski prioritet',
        
        // Footer
        'footer_description': 'Profesionalni sistem za upravljanje zalihama i trebovanjima.',
        'navigacija': 'Navigacija',
        'resursi': 'Resursi',
        'kontakt': 'Kontakt',
        'sva_prava_zadrzana': 'Sva prava zadržana.',
        'pravila_privatnosti': 'Pravila privatnosti',
        'uslovi_koriscenja': 'Uslovi korišćenja',
        
        // Dnevni Pazar
        'dnevni_pazar': 'Dnevni Pazar',
        'lista_pazara': 'Lista Pazara',
        'osnovni_podaci': 'Osnovni podaci',
        'izaberite_datum': 'Izaberite datum pazara',
        'izaberite_smenu': 'Izaberite smenu',
        'izaberite_smenu_pomoc': 'Izaberite smenu u kojoj je pazar unet',
        'jutro': 'Jutro',
        'popodne': 'Popodne',
        'vece': 'Veče',
        'automatski_popunjeno': 'Automatski popunjeno',
        'iznosi_pazara': 'Iznosi pazara',
        'gotovina': 'Gotovina',
        'kartice': 'Kartice',
        'ukupno': 'Ukupno',
        'stanje_kase': 'Stanje kase',
        'pocetno_stanje': 'Početno stanje',
        'stanje_na_pocetku': 'Stanje kase na početku smene',
        'stvarno_stanje': 'Stvarno stanje',
        'stanje_na_kraju': 'Stvarno stanje kase na kraju smene',
        'razlika': 'Razlika',
        'razlika_izmedju': 'Razlika između očekivanog i stvarnog stanja',
        'zakljucaj': 'Zaključaj',
        'kopiraj_izvestaj': 'Kopiraj izveštaj',
        'pregled_izvestaja': 'Pregled izveštaja',
        'filteri': 'Filteri',
        'sve_smene': 'Sve smene',
        'svi_statusi': 'Svi statusi',
        'otvoren': 'Otvoren',
        'zakljucen': 'Zaključen',
        'primeni_filtere': 'Primeni filtere',
        'resetuj': 'Resetuj',
        'pazari': 'Pazari',
        'ukupno_pazara': 'Ukupno pazara',
        'nema_pazara': 'Nema pazara za prikaz.',
        'prikazano': 'Prikazano',
        'pretrazi_po_zaposlenom': 'Pretraži po zaposlenom',
        'raspored_novca': 'Raspored novca',
        'novcanice': 'Novčanice',
        'kovanice': 'Kovanice',
        'ukupno_novcanice': 'Ukupno novčanice',
        'ukupno_kovanice': 'Ukupno kovanice',
        'ukupno_gotovina': 'Ukupno gotovina',
        'visak': 'višak',
        'manjak': 'manjak',
        'datum_label_report': 'Datum:',
        'smena_label_report': 'Smena:',
        'zaposleni_label_report': 'Zaposleni:',
        'valuta_label': 'Valuta:',
        'ocekivano': 'Očekivano:',
        'izvestaj_generisan': 'Izveštaj generisan putem internog sistema Stockly',
        'nacin_unosa': 'Način unosa',
        'direktan_unos': 'Direktan unos',
        'preko_novcanica': 'Preko novčanica',
        'izaberite_nacin_unosa': 'Izaberite način unosa gotovine',
        'pun_pazar': 'Pun pazar (gotovina)',
        'pazar_uspesno_sacuvan': 'Pazar je uspešno sačuvan.',
        'pazar_uspesno_izmenjen': 'Pazar je uspešno izmenjen.',
        'pazar_uspesno_zakljucen': 'Pazar je uspešno zaključen.',
        'izvestaj_kopiran': 'Izveštaj je kopiran u clipboard.',
        'izvestaj_kopiran_viber': 'Izveštaj je kopiran. Otvorite Viber i nalepite poruku.',
        'zakljucen_pazar_se_ne_moze_menjati': 'Zaključen pazar se ne može menjati.',
        'pazar_nije_pronadjen': 'Pazar nije pronađen.',
        'molimo_popunite_polja': 'Molimo popunite sva obavezna polja.',
        'molimo_unesite_iznose': 'Molimo unesite sve iznose.',
        'svi_iznosi_moraju_biti_validni': 'Svi iznosi moraju biti validni pozitivni brojevi.',
        'samo_admin_moze_zakljuciti': 'Samo admin može zaključati pazar.',
        'pazar_mora_biti_sacuvan': 'Pazar mora biti sačuvan pre zaključavanja.',
        'pazar_je_vec_zakljucen': 'Pazar je već zaključen.',
        'nemate_dozvolu_dnevni_pazar': 'Nemate dozvolu za pristup modulu Dnevni Pazar.',
        'potvrdi_zakljucavanje_pazara': 'Da li ste sigurni da želite da zaključite ovaj pazar? Zaključan pazar se ne može menjati.',
        
        // Permisije
        'permisije': 'Permisije',
        'can_use_daily_cash_name': 'Dnevni Pazar',
        'can_use_daily_cash_desc': 'Dozvoljava pristup modulu za unos dnevnog pazara'
    },
    en: {
        // Header i navigacija
        'dashboard': 'Dashboard',
        'trebovanje': 'Requisition',
        'artikli': 'Articles',
        'korisnici': 'Users',
        'analitika': 'Analytics',
        'audit_log': 'Audit Log',
        'istorija': 'History',
        
        // Dashboard
        'pregled': 'Overview',
        'dobrodosli_nazad': 'Welcome back',
        'ukupno_artikala': 'Total Articles',
        'u_sistemu': 'In system',
        'korisnika': 'Users',
        'aktivnih_naloga': 'Active accounts',
        'trebovanja': 'Requisitions',
        'ukupno_kreirano': 'Total created',
        'sablona': 'Templates',
        'sacuvano': 'Saved',
        'brze_akcije': 'Quick Actions',
        'kreiraj_trebovanje': 'Create Requisition',
        'dodaj_artikle_i_posalji_narudzbu': 'Add articles and send order',
        'upravljaj_artiklima': 'Manage Articles',
        'dodaj_izmeni_ili_obrisi_artikle': 'Add, edit or delete articles',
        'moduli': 'Modules',
        'kreiraj_i_posalji_narudzbe_artikala': 'Create and send article orders via WhatsApp or Viber',
        'upravljaj_bazom_artikala': 'Manage article database divided by sections',
        'upravljaj_korisnickim_nalozima': 'Manage user accounts and permissions',
        'pregled_statistika': 'View statistics and operational data',
        'istorija_svih_akcija': 'History of all actions and changes in the system',
        
        // Login
        'prijavite_se_na_sistem': 'Sign in to the system',
        'korisnicko_ime': 'Username',
        'unesite_korisnicko_ime': 'Enter username',
        'lozinka': 'Password',
        'unesite_lozinku': 'Enter password',
        'prijavi_se': 'Sign In',
        'greska_prijavljivanja': 'Login Error',
        'pogresno_korisnicko_ime_ili_lozinka': 'Incorrect username or password',
        
        // Trebovanje
        'artikli': 'Articles',
        'pice': 'Beverages',
        'hrana': 'Food',
        'ostalo': 'Other',
        'dodaj_novi_artikal': 'Add new article',
        'unesite_naziv_artikla': 'Enter article name',
        'dodaj': 'Add',
        'korpa': 'Cart',
        'obrisi_korpu': 'Clear Cart',
        'korpa_je_prazna': 'Cart is empty',
        'dodajte_artikle_u_korpu': 'Add articles to cart',
        'prioritet': 'Priority',
        'standard': 'Standard',
        'hitno': 'URGENT',
        'niski_prioritet': 'Low Priority',
        'sacuvaj_kao_sablon': 'Save as Template',
        'ucitaj_sablon': 'Load Template',
        'istorija': 'History',
        'sacuvaj': 'Save',
        'kopiraj': 'Copy',
        'odjavi_se': 'Logout',
        'da_li_ste_sigurni_da_zelite_da_se_odjavite': 'Are you sure you want to logout?',
        
        // Trebovanje - Message Generation
        'trebovanje_naslov': 'REQUISITION',
        'lokal_label': 'Location:',
        'datum_label': 'Date:',
        'zaposleni_label': 'Employee:',
        'prioritet_label': 'Priority:',
        'sadrzaj_naslov': 'CONTENT',
        'trebovanje_footer': 'Requisition generated via internal system',
        'pice_velika': 'BEVERAGES',
        'hrana_velika': 'FOOD',
        'ostalo_velika': 'OTHER',
        'hitno_prioritet': '🚨 URGENT',
        'standard_prioritet': 'Standard',
        'niski_prioritet_poruka': '⚪ Low Priority',
        
        // Artikli
        'upravljanje_artiklima': 'Article Management',
        'nazad': 'Back',
        'dodaj_artikal': 'Add Article',
        'sekcija': 'Section',
        'naziv_artikla': 'Article Name',
        'nema_artikala': 'No articles. Add a new article.',
        'dodajte_prvi_artikal': 'Add first article',
        'lista_artikala': 'Article List',
        'unesite_naziv_artikla': 'Enter article name',
        'sve': 'All',
        
        // Korisnici
        'upravljanje_korisnicima': 'User Management',
        'dodaj_korisnika': 'Add User',
        'uloga': 'Role',
        'zaposleni': 'Employee',
        'admin': 'Admin',
        'lokal': 'Location',
        'nema_korisnika': 'No users',
        
        // Opšte
        'da': 'Yes',
        'ne': 'No',
        'izmeni': 'Edit',
        'obrisi': 'Delete',
        'ponisti': 'Cancel',
        'potvrdi': 'Confirm',
        'greska': 'Error',
        'uspeh': 'Success',
        'upozorenje': 'Warning',
        
        // Footer
        'footer_description': 'Professional inventory and requisition management system.',
        'navigacija': 'Navigation',
        'resursi': 'Resources',
        'kontakt': 'Contact',
        'sva_prava_zadrzana': 'All rights reserved.',
        'pravila_privatnosti': 'Privacy Policy',
        'uslovi_koriscenja': 'Terms of Use',
        
        // Dnevni Pazar
        'dnevni_pazar': 'Daily Sales',
        'lista_pazara': 'Sales List',
        'osnovni_podaci': 'Basic Information',
        'izaberite_datum': 'Select sales date',
        'izaberite_smenu': 'Select shift',
        'izaberite_smenu_pomoc': 'Select the shift in which sales were entered',
        'jutro': 'Morning',
        'popodne': 'Afternoon',
        'vece': 'Evening',
        'automatski_popunjeno': 'Auto-filled',
        'iznosi_pazara': 'Sales Amounts',
        'gotovina': 'Cash',
        'kartice': 'Cards',
        'ukupno': 'Total',
        'stanje_kase': 'Cash Register Status',
        'pocetno_stanje': 'Starting Balance',
        'stanje_na_pocetku': 'Cash register balance at the start of shift',
        'stvarno_stanje': 'Actual Balance',
        'stanje_na_kraju': 'Actual cash register balance at the end of shift',
        'razlika': 'Difference',
        'razlika_izmedju': 'Difference between expected and actual balance',
        'zakljucaj': 'Lock',
        'kopiraj_izvestaj': 'Copy Report',
        'pregled_izvestaja': 'Report Preview',
        'filteri': 'Filters',
        'sve_smene': 'All Shifts',
        'svi_statusi': 'All Statuses',
        'otvoren': 'Open',
        'zakljucen': 'Locked',
        'primeni_filtere': 'Apply Filters',
        'resetuj': 'Reset',
        'pazari': 'Sales',
        'ukupno_pazara': 'Total Sales',
        'nema_pazara': 'No sales to display.',
        'prikazano': 'Displayed',
        'pretrazi_po_zaposlenom': 'Search by employee',
        'raspored_novca': 'Cash Breakdown',
        'novcanice': 'Bills',
        'kovanice': 'Coins',
        'ukupno_novcanice': 'Total Bills',
        'ukupno_kovanice': 'Total Coins',
        'ukupno_gotovina': 'Total Cash',
        'visak': 'surplus',
        'manjak': 'shortage',
        'datum_label_report': 'Date:',
        'smena_label_report': 'Shift:',
        'zaposleni_label_report': 'Employee:',
        'valuta_label': 'Currency:',
        'ocekivano': 'Expected:',
        'izvestaj_generisan': 'Report generated via Stockly internal system',
        'nacin_unosa': 'Input Method',
        'direktan_unos': 'Direct Input',
        'preko_novcanica': 'By Denominations',
        'izaberite_nacin_unosa': 'Select cash input method',
        'pun_pazar': 'Full Cash Amount',
        'pazar_uspesno_sacuvan': 'Sales record successfully saved.',
        'pazar_uspesno_izmenjen': 'Sales record successfully updated.',
        'pazar_uspesno_zakljucen': 'Sales record successfully locked.',
        'izvestaj_kopiran': 'Report copied to clipboard.',
        'izvestaj_kopiran_viber': 'Report copied. Open Viber and paste the message.',
        'zakljucen_pazar_se_ne_moze_menjati': 'Locked sales record cannot be modified.',
        'pazar_nije_pronadjen': 'Sales record not found.',
        'molimo_popunite_polja': 'Please fill in all required fields.',
        'molimo_unesite_iznose': 'Please enter all amounts.',
        'svi_iznosi_moraju_biti_validni': 'All amounts must be valid positive numbers.',
        'samo_admin_moze_zakljuciti': 'Only admin can lock sales records.',
        'pazar_mora_biti_sacuvan': 'Sales record must be saved before locking.',
        'pazar_je_vec_zakljucen': 'Sales record is already locked.',
        'nemate_dozvolu_dnevni_pazar': 'You do not have permission to access the Daily Sales module.',
        'potvrdi_zakljucavanje_pazara': 'Are you sure you want to lock this sales record? Locked records cannot be modified.',
        
        // Permisije
        'permisije': 'Permissions',
        'can_use_daily_cash_name': 'Daily Cash',
        'can_use_daily_cash_desc': 'Allows access to the daily cash register module'
    },
    de: {
        // Header i navigacija
        'dashboard': 'Dashboard',
        'trebovanje': 'Anforderung',
        'artikli': 'Artikel',
        'korisnici': 'Benutzer',
        'analitika': 'Analytik',
        'audit_log': 'Audit-Protokoll',
        'istorija': 'Verlauf',
        
        // Dashboard
        'pregled': 'Übersicht',
        'dobrodosli_nazad': 'Willkommen zurück',
        'ukupno_artikala': 'Artikel gesamt',
        'u_sistemu': 'Im System',
        'korisnika': 'Benutzer',
        'aktivnih_naloga': 'Aktive Konten',
        'trebovanja': 'Anforderungen',
        'ukupno_kreirano': 'Gesamt erstellt',
        'sablona': 'Vorlagen',
        'sacuvano': 'Gespeichert',
        'brze_akcije': 'Schnellaktionen',
        'kreiraj_trebovanje': 'Anforderung erstellen',
        'dodaj_artikle_i_posalji_narudzbu': 'Artikel hinzufügen und Bestellung senden',
        'upravljaj_artiklima': 'Artikel verwalten',
        'dodaj_izmeni_ili_obrisi_artikle': 'Artikel hinzufügen, bearbeiten oder löschen',
        'moduli': 'Module',
        'kreiraj_i_posalji_narudzbe_artikala': 'Artikelbestellungen über WhatsApp oder Viber erstellen und senden',
        'upravljaj_bazom_artikala': 'Artikeldatenbank nach Bereichen verwalten',
        'upravljaj_korisnickim_nalozima': 'Benutzerkonten und Berechtigungen verwalten',
        'pregled_statistika': 'Statistiken und Betriebsdaten anzeigen',
        'istorija_svih_akcija': 'Verlauf aller Aktionen und Änderungen im System',
        
        // Login
        'prijavite_se_na_sistem': 'Anmelden',
        'korisnicko_ime': 'Benutzername',
        'unesite_korisnicko_ime': 'Benutzername eingeben',
        'lozinka': 'Passwort',
        'unesite_lozinku': 'Passwort eingeben',
        'prijavi_se': 'Anmelden',
        'greska_prijavljivanja': 'Anmeldefehler',
        'pogresno_korisnicko_ime_ili_lozinka': 'Falscher Benutzername oder Passwort',
        
        // Trebovanje
        'artikli': 'Artikel',
        'pice': 'Getränke',
        'hrana': 'Essen',
        'ostalo': 'Sonstiges',
        'dodaj_novi_artikal': 'Neuen Artikel hinzufügen',
        'unesite_naziv_artikla': 'Artikelname eingeben',
        'dodaj': 'Hinzufügen',
        'korpa': 'Warenkorb',
        'obrisi_korpu': 'Warenkorb leeren',
        'korpa_je_prazna': 'Warenkorb ist leer',
        'dodajte_artikle_u_korpu': 'Artikel zum Warenkorb hinzufügen',
        'prioritet': 'Priorität',
        'standard': 'Standard',
        'hitno': 'DRINGEND',
        'niski_prioritet': 'Niedrige Priorität',
        'sacuvaj_kao_sablon': 'Als Vorlage speichern',
        'ucitaj_sablon': 'Vorlage laden',
        'istorija': 'Verlauf',
        'sacuvaj': 'Speichern',
        'kopiraj': 'Kopieren',
        'odjavi_se': 'Abmelden',
        'da_li_ste_sigurni_da_zelite_da_se_odjavite': 'Möchten Sie sich wirklich abmelden?',
        
        // Artikli
        'upravljanje_artiklima': 'Artikelverwaltung',
        'nazad': 'Zurück',
        'dodaj_artikal': 'Artikel hinzufügen',
        'sekcija': 'Bereich',
        'naziv_artikla': 'Artikelname',
        'nema_artikala': 'Keine Artikel. Fügen Sie einen neuen Artikel hinzu.',
        'dodajte_prvi_artikal': 'Ersten Artikel hinzufügen',
        'lista_artikala': 'Artikelliste',
        'unesite_naziv_artikla': 'Artikelname eingeben',
        'sve': 'Alle',
        
        // Korisnici
        'upravljanje_korisnicima': 'Benutzerverwaltung',
        'dodaj_korisnika': 'Benutzer hinzufügen',
        'uloga': 'Rolle',
        'zaposleni': 'Mitarbeiter',
        'admin': 'Administrator',
        'lokal': 'Standort',
        'nema_korisnika': 'Keine Benutzer',
        'lista_korisnika': 'Benutzerliste',
        'naziv_lokala_opciono': 'Standortname (optional)',
        'ime_lokala_automatski': 'Standortname wird automatisch in Anforderung ausgefüllt',
        'ucitavanje': 'Laden...',
        'istorija_trebovanja': 'Anforderungsverlauf',
        'akcija': 'Aktion',
        'sve_akcije': 'Alle Aktionen',
        'pretrazi_po_korisniku': 'Nach Benutzer suchen',
        'export': 'Exportieren',
        'ukupno_trebovanja': 'Anforderungen gesamt',
        'aktivnih_korisnika': 'Aktive Benutzer',
        'koriscenja_sablona': 'Vorlagennutzungen',
        'statistika_po_korisnicima': 'Statistik nach Benutzern',
        'najcesce_narucivani_artikli': 'Häufigste bestellte Artikel',
        'statistika_po_prioritetima': 'Statistik nach Priorität',
        'koriscenje_sablona': 'Vorlagennutzung',
        'aktivnost_zadnjih_30_dana': 'Aktivität (letzte 30 Tage)',
        'nemate_dozvolu': 'Sie haben keine Berechtigung, auf diese Seite zuzugreifen.',
        'kreiran': 'Erstellt',
        'udji_u_nalog': 'Mitarbeiterkonto betreten',
        'pregledaj_kao': 'Ansehen als',
        'promeni_lozinku': 'Passwort ändern',
        'promeni_lokal': 'Standort ändern',
        'promeni_ulogu': 'Rolle ändern',
        'nema_sacuvanih_trebovanja': 'Keine gespeicherten Anforderungen.',
        'artikala': 'Artikel',
        'ponovi': 'Wiederholen',
        'nema_log_unosa': 'Keine Logeinträge.',
        'impersonation': 'PERSONIFIZIERUNG',
        'nema_podataka_o_korisnicima': 'Keine Benutzerdaten.',
        'nema_podataka_o_artiklima': 'Keine Artikeldaten.',
        'ukupno': 'gesamt',
        'nema_podataka_o_sablonima': 'Keine Vorlagendaten.',
        'nema_podataka_o_aktivnosti': 'Keine Aktivitätsdaten.',
        'nema_artikala_u_sekciji': 'Keine Artikel in Bereich',
        'dodajte_novi_artikal_iznad': 'Neuen Artikel oben hinzufügen.',
        'dodato': 'Hinzugefügt',
        'da_li_ste_sigurni_da_zelite_da_obrisete_sve_iz_korpe': 'Sind Sie sicher, dass Sie alle Artikel aus dem Warenkorb löschen möchten?',
        
        // Opšte
        'da': 'Ja',
        'ne': 'Nein',
        'izmeni': 'Bearbeiten',
        'obrisi': 'Löschen',
        'ponisti': 'Abbrechen',
        'potvrdi': 'Bestätigen',
        'greska': 'Fehler',
        'uspeh': 'Erfolg',
        'upozorenje': 'Warnung',
        
        // Poruka trebovanja
        'trebovanje_naslov': 'ANFORDERUNG',
        'lokal_label': 'Standort:',
        'datum_label': 'Datum:',
        'zaposleni_label': 'Mitarbeiter:',
        'prioritet_label': 'Priorität:',
        'sadrzaj_naslov': 'INHALT',
        'trebovanje_footer': 'Anforderung über internes System generiert',
        'pice_velika': 'GETRÄNKE',
        'hrana_velika': 'ESSEN',
        'ostalo_velika': 'SONSTIGES',
        'hitno_prioritet': '🚨 DRINGEND',
        'standard_prioritet': 'Standard',
        'niski_prioritet_poruka': '⚪ Niedrige Priorität',
        
        // Footer
        'footer_description': 'Professionelles System zur Bestands- und Anforderungsverwaltung.',
        'navigacija': 'Navigation',
        'resursi': 'Ressourcen',
        'kontakt': 'Kontakt',
        'sva_prava_zadrzana': 'Alle Rechte vorbehalten.',
        'pravila_privatnosti': 'Datenschutzrichtlinie',
        'uslovi_koriscenja': 'Nutzungsbedingungen',
        
        // Dnevni Pazar
        'dnevni_pazar': 'Tagesumsatz',
        'lista_pazara': 'Umsatzliste',
        'osnovni_podaci': 'Grundinformationen',
        'izaberite_datum': 'Umsatzdatum auswählen',
        'izaberite_smenu': 'Schicht auswählen',
        'izaberite_smenu_pomoc': 'Wählen Sie die Schicht aus, in der der Umsatz eingegeben wurde',
        'jutro': 'Morgen',
        'popodne': 'Nachmittag',
        'vece': 'Abend',
        'automatski_popunjeno': 'Automatisch ausgefüllt',
        'iznosi_pazara': 'Umsatzbeträge',
        'gotovina': 'Bargeld',
        'kartice': 'Karten',
        'ukupno': 'Gesamt',
        'stanje_kase': 'Kassenstatus',
        'pocetno_stanje': 'Anfangsbestand',
        'stanje_na_pocetku': 'Kassenbestand zu Beginn der Schicht',
        'stvarno_stanje': 'Tatsächlicher Bestand',
        'stanje_na_kraju': 'Tatsächlicher Kassenbestand am Ende der Schicht',
        'razlika': 'Differenz',
        'razlika_izmedju': 'Differenz zwischen erwartetem und tatsächlichem Bestand',
        'zakljucaj': 'Sperren',
        'kopiraj_izvestaj': 'Bericht kopieren',
        'pregled_izvestaja': 'Berichtsvorschau',
        'filteri': 'Filter',
        'sve_smene': 'Alle Schichten',
        'svi_statusi': 'Alle Status',
        'otvoren': 'Offen',
        'zakljucen': 'Gesperrt',
        'primeni_filtere': 'Filter anwenden',
        'resetuj': 'Zurücksetzen',
        'pazari': 'Umsätze',
        'ukupno_pazara': 'Gesamtumsatz',
        'nema_pazara': 'Keine Umsätze zum Anzeigen.',
        'prikazano': 'Angezeigt',
        'pretrazi_po_zaposlenom': 'Nach Mitarbeiter suchen',
        'raspored_novca': 'Geldaufstellung',
        'novcanice': 'Scheine',
        'kovanice': 'Münzen',
        'ukupno_novcanice': 'Gesamt Scheine',
        'ukupno_kovanice': 'Gesamt Münzen',
        'ukupno_gotovina': 'Gesamt Bargeld',
        'visak': 'Überschuss',
        'manjak': 'Fehlbetrag',
        'datum_label_report': 'Datum:',
        'smena_label_report': 'Schicht:',
        'zaposleni_label_report': 'Mitarbeiter:',
        'valuta_label': 'Währung:',
        'ocekivano': 'Erwartet:',
        'izvestaj_generisan': 'Bericht generiert über Stockly internes System',
        'nacin_unosa': 'Eingabemethode',
        'direktan_unos': 'Direkte Eingabe',
        'preko_novcanica': 'Nach Stückelung',
        'izaberite_nacin_unosa': 'Wählen Sie die Bargeldeingabemethode',
        'pun_pazar': 'Voller Kassenbetrag',
        'pazar_uspesno_sacuvan': 'Umsatz erfolgreich gespeichert.',
        'pazar_uspesno_izmenjen': 'Umsatz erfolgreich aktualisiert.',
        'pazar_uspesno_zakljucen': 'Umsatz erfolgreich gesperrt.',
        'izvestaj_kopiran': 'Bericht in Zwischenablage kopiert.',
        'izvestaj_kopiran_viber': 'Bericht kopiert. Öffnen Sie Viber und fügen Sie die Nachricht ein.',
        'zakljucen_pazar_se_ne_moze_menjati': 'Gesperrter Umsatz kann nicht geändert werden.',
        'pazar_nije_pronadjen': 'Umsatz nicht gefunden.',
        'molimo_popunite_polja': 'Bitte füllen Sie alle Pflichtfelder aus.',
        'molimo_unesite_iznose': 'Bitte geben Sie alle Beträge ein.',
        'svi_iznosi_moraju_biti_validni': 'Alle Beträge müssen gültige positive Zahlen sein.',
        'samo_admin_moze_zakljuciti': 'Nur Admin kann Umsätze sperren.',
        'pazar_mora_biti_sacuvan': 'Umsatz muss vor dem Sperren gespeichert werden.',
        'pazar_je_vec_zakljucen': 'Umsatz ist bereits gesperrt.',
        'nemate_dozvolu_dnevni_pazar': 'Sie haben keine Berechtigung für den Zugriff auf das Tagesumsatz-Modul.',
        'potvrdi_zakljucavanje_pazara': 'Sind Sie sicher, dass Sie diesen Umsatz sperren möchten? Gesperrte Umsätze können nicht geändert werden.',
        
        // Permisije
        'permisije': 'Berechtigungen',
        'can_use_daily_cash_name': 'Tageskasse',
        'can_use_daily_cash_desc': 'Ermöglicht Zugriff auf das Modul für die Tageskasse'
    }
};

/**
 * Inicijalizuje jezik pri učitavanju stranice
 */
function initLanguage() {
    const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY) || DEFAULT_LANGUAGE;
    setLanguage(savedLanguage);
    updateLanguageToggle();
}

/**
 * Postavlja jezik
 * @param {string} lang - 'sr', 'en' ili 'de'
 */
function setLanguage(lang) {
    if (!translations[lang]) {
        lang = DEFAULT_LANGUAGE;
    }
    
    document.documentElement.setAttribute('lang', lang);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    updateLanguageToggle();
    translatePage();
}

/**
 * Vraća trenutni jezik
 * @returns {string} - 'sr', 'en' ili 'de'
 */
function getCurrentLanguage() {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) || DEFAULT_LANGUAGE;
}

/**
 * Vraća prevod za ključ
 * @param {string} key - Ključ za prevod
 * @returns {string} - Preveden tekst
 */
function t(key) {
    const lang = getCurrentLanguage();
    return translations[lang]?.[key] || translations[DEFAULT_LANGUAGE]?.[key] || key;
}

/**
 * Menja jezik (cycle kroz dostupne jezike)
 */
function toggleLanguage() {
    const currentLang = getCurrentLanguage();
    const languages = ['sr', 'en', 'de'];
    const currentIndex = languages.indexOf(currentLang);
    const nextIndex = (currentIndex + 1) % languages.length;
    setLanguage(languages[nextIndex]);
}

/**
 * Ažurira dugme za promenu jezika
 */
function updateLanguageToggle() {
    const lang = getCurrentLanguage();
    const langNames = {
        'sr': 'SR',
        'en': 'EN',
        'de': 'DE'
    };
    
    const langFullNames = {
        'sr': 'Srpski',
        'en': 'English',
        'de': 'Deutsch'
    };
    
    const toggleBtn = document.getElementById('language-toggle');
    const sidebarToggleBtn = document.getElementById('sidebar-language-toggle');
    
    // Ažurira glavni language toggle (sa SVG ikonom)
    if (toggleBtn) {
        const span = toggleBtn.querySelector('span');
        if (span) {
            span.textContent = langNames[lang] || 'SR';
        } else {
            toggleBtn.textContent = langNames[lang] || 'SR';
        }
        toggleBtn.title = `Promeni jezik (${langFullNames[lang]})`;
    }
    
    // Ažurira sidebar language toggle
    if (sidebarToggleBtn) {
        const label = sidebarToggleBtn.querySelector('.action-label');
        if (label) {
            label.textContent = langNames[lang] || 'SR';
        } else {
            // Ako nema label, dodaj ga
            const existingLabel = sidebarToggleBtn.querySelector('span');
            if (existingLabel) {
                existingLabel.textContent = langNames[lang] || 'SR';
            } else {
                const newLabel = document.createElement('span');
                newLabel.className = 'action-label';
                newLabel.textContent = langNames[lang] || 'SR';
                sidebarToggleBtn.appendChild(newLabel);
            }
        }
        sidebarToggleBtn.title = `Promeni jezik (${langFullNames[lang]})`;
    }
}

/**
 * Prevodi sve elemente na stranici
 */
// Flag da spreči beskonačnu petlju
let _isTranslating = false;

function translatePage() {
    // Ako je već u toku prevod, preskoči
    if (_isTranslating) {
        return;
    }
    
    _isTranslating = true;
    try {
        // Prevodi elemente sa data-i18n atributom
        document.querySelectorAll('[data-i18n]').forEach(element => {
            try {
                const key = element.getAttribute('data-i18n');
                if (!key) return;
                
                const translation = t(key);
        
                if (element.tagName === 'INPUT' && (element.type === 'text' || element.type === 'password')) {
                    element.placeholder = translation;
                } else if (element.tagName === 'INPUT' && element.type === 'submit' || element.tagName === 'BUTTON') {
                    // Za button-e, proveri da li ima span unutra (za ikone)
                    const span = element.querySelector('span');
                    if (span) {
                        span.textContent = translation;
                    } else {
                        element.textContent = translation;
                    }
                } else if (element.tagName === 'OPTION') {
                    element.textContent = translation;
                } else if (element.tagName === 'SPAN') {
                    // Za span elemente, zameni samo tekst (čuva ikone i ostale child elemente)
                    // Proveri da li ima child elemente (kao SVG ikone)
                    const hasChildren = element.children.length > 0;
                    if (hasChildren) {
                        // Ako ima child elemente, zameni samo text node-ove
                        const textNodes = Array.from(element.childNodes).filter(node => 
                            node.nodeType === 3 // Node.TEXT_NODE = 3
                        );
                        // Ukloni sve text node-ove
                        textNodes.forEach(node => node.remove());
                        // Dodaj prevod na kraju
                        element.appendChild(document.createTextNode(translation));
                    } else {
                        // Ako nema child elemente, zameni ceo tekst
                        element.textContent = translation;
                    }
                } else if (element.tagName === 'LABEL') {
                    // Za label elemente, zameni tekst ali zadrži strukturu
                    element.textContent = translation;
                } else {
                    // Za sve ostale elemente (DIV, H2, H3, itd.)
                    // Ako element ima samo tekst (nema child elemenata osim text node-ova), zameni ga
                    const hasChildren = element.children.length > 0;
                    if (!hasChildren) {
                        element.textContent = translation;
                    } else {
                        // Ako ima child elemente, proveri da li je sam element sa data-i18n
                        // ili ima child element sa data-i18n
                        const childWithI18n = element.querySelector('[data-i18n]');
                        if (childWithI18n && childWithI18n !== element) {
                            // Ako ima child element sa data-i18n, ne menjaj ovaj element
                            // Child element će biti obrađen posebno
                        } else {
                            // Pokušaj da zameniš samo tekst node-ove
                            const textNodes = Array.from(element.childNodes).filter(node => 
                                node.nodeType === 3 && node.textContent.trim() // Node.TEXT_NODE = 3
                            );
                            if (textNodes.length > 0) {
                                // Zameni prvi text node
                                textNodes[0].textContent = translation;
                                // Ukloni ostale text node-ove
                                for (let i = 1; i < textNodes.length; i++) {
                                    textNodes[i].remove();
                                }
                            }
                        }
                    }
                }
            } catch (error) {
                console.error('Greška pri prevodu elementa:', error, element);
            }
        });
        
        // Prevodi placeholder-e sa data-i18n-placeholder atributom
        document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            element.placeholder = t(key);
        });
        
        // Prevodi title atribute
        document.querySelectorAll('[data-i18n-title]').forEach(element => {
            const key = element.getAttribute('data-i18n-title');
            element.title = t(key);
        });
        
        // Osvežava poruku ako postoji funkcija
        if (typeof updateMessagePreview === 'function') {
            updateMessagePreview();
        }
    } catch (error) {
        console.error('Greška pri prevodu stranice:', error);
    } finally {
        // Emituje event za promenu jezika (nakon što je prevod završen)
        _isTranslating = false;
        document.dispatchEvent(new CustomEvent('languageChanged'));
    }
}

// Inicijalizuje jezik kada se DOM učita
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLanguage);
} else {
    initLanguage();
}

