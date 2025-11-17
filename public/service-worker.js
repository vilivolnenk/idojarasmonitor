// public/service-worker.js
const CACHE_NAME = 'weather-monitor-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/static/css/main.css',
  '/static/js/main.js',
  '/manifest.json',
  '/weather-icon-192.png',
  '/weather-icon-512.png'
];

// Service Worker telepítése
self.addEventListener('install', (event) => {
  console.log('Service Worker telepítése...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Cache megnyitva');
        return cache.addAll(urlsToCache);
      })
      .then(() => self.skipWaiting())
  );
});

// Service Worker aktiválása
self.addEventListener('activate', (event) => {
  console.log('Service Worker aktiválása...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Régi cache törlése:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch események kezelése - Network First stratégia
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Ha sikeres a hálózati kérés, cache-eljük
        if (response && response.status === 200) {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return response;
      })
      .catch(() => {
        // Ha nincs hálózat, próbáljuk meg a cache-ből
        return caches.match(event.request).then((response) => {
          if (response) {
            return response;
          }
          
          // Ha nincs a cache-ben sem, offline oldal
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html');
          }
        });
      })
  );
});

// Push értesítések kezelése
self.addEventListener('push', (event) => {
  console.log('Push értesítés érkezett:', event);

  let notificationData = {
    title: 'Időjárás riasztás',
    body: 'Új időjárás esemény!',
    icon: '/weather-icon-192.png',
    badge: '/weather-icon-192.png',
    vibrate: [200, 100, 200],
    data: {
      url: '/'
    }
  };

  if (event.data) {
    try {
      const data = event.data.json();
      notificationData = {
        ...notificationData,
        title: data.notification?.title || notificationData.title,
        body: data.notification?.body || notificationData.body,
        data: data.data || notificationData.data
      };
    } catch (e) {
      console.error('Push adat parse hiba:', e);
    }
  }

  event.waitUntil(
    self.registration.showNotification(notificationData.title, notificationData)
  );
});

// Értesítés kattintás kezelése
self.addEventListener('notificationclick', (event) => {
  console.log('Értesítés kattintás:', event);
  
  event.notification.close();

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // Ha már van nyitott ablak, fókuszálunk rá
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if (client.url === '/' && 'focus' in client) {
            return client.focus();
          }
        }
        // Ha nincs, új ablakot nyitunk
        if (clients.openWindow) {
          return clients.openWindow(event.notification.data.url || '/');
        }
      })
  );
});

// Háttér szinkronizáció
self.addEventListener('sync', (event) => {
  console.log('Háttér szinkronizáció:', event.tag);
  
  if (event.tag === 'sync-weather-data') {
    event.waitUntil(syncWeatherData());
  }
});

// Időjárás adatok szinkronizálása
async function syncWeatherData() {
  try {
    // Itt történne az offline során mentett adatok feltöltése
    console.log('Időjárás adatok szinkronizálása...');
    
    const cache = await caches.open(CACHE_NAME);
    const requests = await cache.keys();

for (const req of requests) {
  console.log('Szinkronizálandó offline kérés:', req.url);
}

    
    // Szinkronizálási logika
    return Promise.resolve();
  } catch (error) {
    console.error('Szinkronizáció hiba:', error);
    return Promise.reject(error);
  }
}