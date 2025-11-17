// public/firebase-messaging-sw.js
// Firebase Cloud Messaging Service Worker

importScripts('https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js');

// Firebase konfiguráció
// FONTOS: Cseréld le a saját Firebase konfigurációdra!
firebase.initializeApp({
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
});

const messaging = firebase.messaging();

// Háttérben érkező üzenetek kezelése
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Háttér üzenet érkezett:', payload);

  const notificationTitle = payload.notification?.title || 'Időjárás riasztás';
  const notificationOptions = {
    body: payload.notification?.body || 'Új időjárás esemény',
    icon: '/weather-icon-192.png',
    badge: '/weather-icon-192.png',
    vibrate: [200, 100, 200],
    tag: 'weather-alert',
    requireInteraction: true,
    data: {
      url: payload.data?.url || '/',
      city: payload.data?.city,
      timestamp: Date.now()
    },
    actions: [
      {
        action: 'open',
        title: 'Megnyitás'
      },
      {
        action: 'close',
        title: 'Bezárás'
      }
    ]
  };

  return self.registration.showNotification(notificationTitle, notificationOptions);
});

// Értesítés kattintás kezelése
self.addEventListener('notificationclick', (event) => {
  console.log('[firebase-messaging-sw.js] Értesítés kattintás:', event);

  event.notification.close();

  if (event.action === 'close') {
    return;
  }

  // Alkalmazás megnyitása vagy fókuszálás
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        const url = event.notification.data?.url || '/';

        // Ha már van nyitott ablak
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if (client.url === url && 'focus' in client) {
            return client.focus();
          }
        }

        // Ha nincs nyitott ablak, új megnyitása
        if (clients.openWindow) {
          return clients.openWindow(url);
        }
      })
  );
});