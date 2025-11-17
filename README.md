# 🌤️ Időjárás Monitorozó PWA

Progressive Web Application időjárás monitorozáshoz és automatikus riasztásokhoz, React + Firebase alapokon.

## ✨ Főbb funkciók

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
- Push értesítések
- Háttér szinkronizáció

## 🛠️ Technológiai stack

### Backend
- **Firebase Firestore** - NoSQL adatbázis
- **Firebase Cloud Functions** - Szerveroldali logika
- **Firebase Hosting** - Static hosting
- **Firebase Cloud Messaging** - Push értesítések

### API
- **OpenWeatherMap** - Időjárás adatok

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

---------------------------------------------------------------------------------------
- OpenWeatherMap API
- Firebase Platform
- React Community
- Tailwind CSS
