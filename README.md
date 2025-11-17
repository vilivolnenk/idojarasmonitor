# 🌤️ Időjárás Monitorozó PWA

Progressive Web Application időjárás monitorozáshoz és automatikus riasztásokhoz, React + Firebase alapokon.

## ✨ Főbb funkciók

### 📊 Dashboard
- Aktuális időjárás megjelenítése
- Valós idejű adatok
- Vizuális időjárás ikonok
- Részletes meteorológiai adatok

### 🔔 Előfizetések
- Városok hozzáadása/törlése
- Egyedi riasztási feltételek beállítása:
  - Min/Max hőmérséklet
  - Maximális szélsebesség
  - Csapadék riasztás
- Ellenőrzési ciklusok testreszabása
- Push értesítések

### 📈 Historikus adatok
- 6 óra - 7 nap közötti időszak
- Interaktív grafikonok (Recharts)
- Táblázatos nézet
- Statisztikák (átlag, min, max)

### 📱 PWA funkciók
- Offline működés
- Telepíthető (Android, iOS, Desktop)
- Push értesítések
- Háttér szinkronizáció
- Service Worker cache

## 🛠️ Technológiai stack

### Frontend
- **React 18** - UI framework
- **Tailwind CSS** - Styling
- **Lucide React** - Ikonok
- **Recharts** - Grafikonok
- **Service Worker** - Offline, cache

### Backend
- **Firebase Firestore** - NoSQL adatbázis
- **Firebase Cloud Functions** - Szerveroldali logika
- **Firebase Hosting** - Static hosting
- **Firebase Cloud Messaging** - Push értesítések

### API
- **OpenWeatherMap** - Időjárás adatok
- Alternatívák: WeatherAPI, AccuWeather, Visual Crossing

## 📦 Telepítés

### 1. Projekt klónozása
```bash
git clone https://github.com/your-username/weather-monitor-pwa.git
cd weather-monitor-pwa
```

### 2. Függőségek telepítése
```bash
npm install
cd functions
npm install
cd ..
```

### 3. Firebase projekt beállítása

1. Hozz létre Firebase projektet: https://console.firebase.google.com
2. Engedélyezd a szolgáltatásokat:
   - Firestore Database
   - Cloud Functions
   - Hosting
   - Cloud Messaging

3. Firebase konfiguráció megszerzése:
```bash
firebase login
firebase init
```

### 4. Környezeti változók

Másold át a `.env.example` fájlt `.env` néven:
```bash
cp .env.example .env
```

Töltsd ki a Firebase konfigurációs adatokkal:
```env
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
# ... stb
```

### 5. Időjárás API kulcs

Regisztrálj OpenWeatherMap API kulcshoz:
- https://openweathermap.org/api
- Ingyenes tier: 1000 hívás/nap

Állítsd be a Cloud Functions konfigurációban:
```bash
firebase functions:config:set weather.apikey="YOUR_API_KEY"
```

### 6. Alkalmazás indítása

Fejlesztői mód:
```bash
npm start
```

Build production-höz:
```bash
npm run build
```

### 7. Firebase deploy

```bash
# Teljes deploy
firebase deploy

# Csak hosting
firebase deploy --only hosting

# Csak functions
firebase deploy --only functions

# Csak Firestore rules
firebase deploy --only firestore:rules
```

## 📱 PWA telepítés

### Desktop
1. Chrome/Edge: Kattints az URL sávban a telepítés ikonra
2. Vagy: Beállítások → Alkalmazás telepítése

### Android
1. Chrome: Menü → Kezdőképernyőhöz adás
2. Értesítés: "Telepítés" gomb

### iOS
1. Safari → Megosztás gomb
2. "Kezdőképernyőhöz adás"

## 🔔 Push értesítések beállítása

### 1. VAPID kulcs generálása
```bash
firebase functions:config:set fcm.vapid_key="YOUR_VAPID_KEY"
```

VAPID kulcs generálás:
- Firebase Console → Project Settings → Cloud Messaging → Web Push certificates

### 2. Service Worker regisztráció
A Service Worker automatikusan regisztrálódik az App.jsx-ben.

### 3. Értesítések engedélyezése
Az alkalmazásban kattints az "Értesítések engedélyezése" gombra.

## 📊 Firestore adatstruktúra

### weatherData kollekció
```javascript
{
  city: "Budapest",
  temperature: 18.5,
  humidity: 65,
  windSpeed: 12.3,
  condition: "Cloudy",
  timestamp: Timestamp
}
```

### subscriptions kollekció
```javascript
{
  userId: "user_id",
  city: "Budapest",
  checkInterval: 60, // perc
  tempMin: 0,
  tempMax: 30,
  windSpeedMax: 50,
  precipitationAlert: true,
  active: true,
  fcmToken: "fcm_token",
  lastCheck: Timestamp,
  createdAt: Timestamp
}
```

### alerts kollekció
```javascript
{
  userId: "user_id",
  city: "Budapest",
  alerts: [
    {
      type: "temp_high",
      message: "Magas hőmérséklet: 35°C"
    }
  ],
  timestamp: Timestamp,
  read: false
}
```

## ⚙️ Cloud Functions

### scheduledWeatherCheck
- **Trigger:** Cron (15 percenként)
- **Funkció:** Aktív előfizetések ellenőrzése, időjárás lekérés

### fetchWeatherData
- **Trigger:** HTTPS Callable
- **Funkció:** Időjárás lekérés egy városhoz

### onSubscriptionCreated
- **Trigger:** Firestore onCreate
- **Funkció:** Első időjárás ellenőrzés új előfizetésnél

### cleanupOldData
- **Trigger:** HTTPS
- **Funkció:** 30 napnál régebbi adatok törlése

### generateDailyStats
- **Trigger:** Cron (napi 00:00)
- **Funkció:** Napi statisztikák generálása

## 🔒 Biztonság

### Firestore Rules
- Előfizetések: Csak tulajdonos írhat/olvashat
- Riasztások: Csak tulajdonos olvashat
- Időjárás adatok: Mindenki olvashat, csak Functions ír

### API kulcsok
- Környezeti változókban tárolva
- Soha ne commitáld a .env fájlt
- Firebase Functions config használata backend-ben

## 🚀 Optimalizáció

### Performance
- Lazy loading komponensek
- Service Worker cache stratégia
- Firestore indexek
- CDN hosting (Firebase)

### SEO & PWA
- manifest.json
- Meta tags
- Lighthouse score: 95+
- Offline ready

## 🐛 Hibaelhárítás

### Service Worker nem regisztrálódik
```bash
# Build újra
npm run build

# Cache törlése böngészőben
# Chrome DevTools → Application → Clear storage
```

### Push értesítések nem működnek
1. Ellenőrizd a VAPID kulcsot
2. Értesítések engedélyezve a böngészőben?
3. HTTPS szükséges (kivéve localhost)

### Firebase deploy hiba
```bash
# Firebase tools frissítése
npm install -g firebase-tools

# Újra bejelentkezés
firebase logout
firebase login
```

## 📝 Licensz

MIT License

## 👨‍💻 Fejlesztés

Új feature vagy bugfix?
1. Fork
2. Feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit (`git commit -m 'Add some AmazingFeature'`)
4. Push (`git push origin feature/AmazingFeature`)
5. Pull Request

## 📞 Kapcsolat

Kérdések, javaslatok: [your-email@example.com]

## 🙏 Köszönet

- OpenWeatherMap API
- Firebase Platform
- React Community
- Tailwind CSS