# Quran Web App v3 (Urdu, Splash, Dark Mode)

## Run (Development)
### 1) Server
cd server
npm install
npm run dev

### 2) Client
cd ../client
npm install
npm run dev

Open http://localhost:5173

## Add new Tafseer DB
Place `.db` files into `server/databases/` and restart the server.
Arabic is always from `server/moin.db`.
Translation & Tafseer come from selected DB's `quran.tr` and `quran.talighe`.

## Splash
Replace image at `client/public/splash.jpg` (auto hides after 3s).
