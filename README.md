# Osobne bilješke — Firebase Auth (3. seminarski rad)

Autor: **Aldin Subašić**  
Predmet: Softversko inženjerstvo (4. razred gimnazije — IT smjer)

## Opis projekta
Jednostavna responzivna web aplikacija za osobne bilješke izrađena u HTML5, CSS3 i vanilla JavaScriptu uz Firebase Authentication (Google Sign-In) i Cloud Firestore. Nakon prijave korisnik vidi svoje ime, email i avatar, može dodavati i brisati vlastite bilješke te se odjaviti.

## Firebase projekt
- Project ID: `osobne-biljeske-aldin`

## Kako pokrenuti
1. U Firebase konzoli provjeri da je uključen **Google** provider u Authentication i kreiran **Firestore Database**.
2. Pokreni lokalni server (npr. VS Code Live Server ili `npx serve`) na `http://localhost:...`.
3. U Firebase konzoli dodaj `localhost` i svoju hosting domenu u **Authorized domains**.

## Objava na GitHub Pages
1. `index.html`, `style.css` i `app.js` moraju biti u korijenu repozitorija, s tačno tim imenima.
2. GitHub: **Settings → Pages → Deploy from a branch → main → / (root) → Save**.
3. Firebase: **Authentication → Settings → Authorized domains** → dodaj `KORISNICKO-IME.github.io` (bez `https://` i bez naziva repozitorija).
4. Firebase: **Firestore Database → Rules** → zalijepi sadržaj fajla `firestore.rules` → **Publish**.

## Live verzija
- Link: `https://KORISNICKO-IME.github.io/NAZIV-REPOZITORIJA/`
