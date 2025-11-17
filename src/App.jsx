import React, { useState, useEffect } from "react";
import { Cloud, Bell, History, Menu, X } from "lucide-react";
import WeatherDashboard from "./components/WeatherDashboard";
import SubscriptionsManager from "./components/SubscriptionsManager";
import WeatherHistory from "./components/WeatherHistory";
import {
  requestNotificationToken,
  onMessageListener,
} from "./config/firebase.config";

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isInstalled, setIsInstalled] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationPermission, setNotificationPermission] =
    useState("default");

  useEffect(() => {
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    if ("Notification" in window) {
      setNotificationPermission(Notification.permission);
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/service-worker.js")
        .then((registration) => {
          console.log("Service Worker regisztrálva:", registration);
        })
        .catch((error) => {
          console.error("Service Worker regisztráció hiba:", error);
        });
    }

    setupNotifications();

    onMessageListener()
      .then((payload) => {
        console.log("Értesítés érkezett:", payload);
        showNotification(payload);
      })
      .catch((err) => console.log("Értesítés hiba:", err));
  }, []);

  const setupNotifications = async () => {
    if (Notification.permission === "granted") {
      const token = await requestNotificationToken();
      if (token) {
        console.log("FCM Token:", token);
      }
    }
  };

  const handleInstallPWA = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      setIsInstalled(true);
      console.log("PWA telepítve");
    }

    setDeferredPrompt(null);
  };

  const requestNotifications = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);

      if (permission === "granted") {
        await setupNotifications();
        alert("Értesítések engedélyezve!");
      } else {
        alert("Értesítések letiltva");
      }
    }
  };

  const showNotification = (payload) => {
    const { notification } = payload;
    if (Notification.permission === "granted") {
      new Notification(notification.title, {
        body: notification.body,
        icon: "/weather-icon-192.png",
        badge: "/weather-icon-192.png",
        vibrate: [200, 100, 200],
      });
    }
  };

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: Cloud },
    { id: "subscriptions", label: "Előfizetések", icon: Bell },
    { id: "history", label: "Előzmények", icon: History },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <Cloud className="w-8 h-8 text-indigo-600" />
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-gray-800">
                  Időjárás Monitorozó
                </h1>
                <p className="text-xs text-gray-500 hidden md:block">
                  Progressive Web Application
                </p>
              </div>
            </div>

            {/* Desktop akciók */}
            <div className="hidden md:flex items-center gap-3">
              {/* Értesítések gomb */}
              {notificationPermission !== "granted" && (
                <button
                  onClick={requestNotifications}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  Értesítések
                </button>
              )}

              {/* PWA telepítés gomb */}
              {!isInstalled && deferredPrompt && (
                <button
                  onClick={handleInstallPWA}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  📱 Telepítés
                </button>
              )}

              {isInstalled && (
                <div className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg">
                  ✓ Telepítve
                </div>
              )}
            </div>

            {/* Mobile menu gomb */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-4 py-3 space-y-2">
              {!isInstalled && deferredPrompt && (
                <button
                  onClick={handleInstallPWA}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg"
                >
                  📱 Telepítés
                </button>
              )}
              {notificationPermission !== "granted" && (
                <button
                  onClick={requestNotifications}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg"
                >
                  <Bell className="w-4 h-4" />
                  Értesítések engedélyezése
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Navigation */}
      <nav className="max-w-7xl mx-auto px-4 py-4">
        <div className="bg-white rounded-xl shadow-md p-2 flex gap-2 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 px-4 py-3 rounded-lg transition-all ${
                  activeTab === item.id
                    ? "bg-indigo-600 text-white shadow-lg"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 pb-8">
        {activeTab === "dashboard" && <WeatherDashboard />}
        {activeTab === "subscriptions" && <SubscriptionsManager />}
        {activeTab === "history" && <WeatherHistory />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-gray-600">
          <p>© 2024 Időjárás Monitorozó PWA | Powered by Firebase & React</p>
          <p className="mt-1 text-xs text-gray-500">
            Időjárás adatok frissítve: {new Date().toLocaleString("hu-HU")}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
