import React, { useState } from 'react';
import { Cloud, Menu, X, Bell, Settings, User } from 'lucide-react';

const Header = ({ onInstallPWA, isInstalled, notificationPermission, onRequestNotifications }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-2xl sticky top-0 z-50 backdrop-blur-lg bg-opacity-95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3 group">
            <div className="relative">
              <Cloud className="w-10 h-10 text-white transform group-hover:scale-110 transition-transform duration-300" />
              <div className="absolute inset-0 bg-white rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Időjárás Monitorozó
              </h1>
              <p className="text-xs text-indigo-100 font-medium">
                Progressive Web Application
              </p>
            </div>
            <div className="sm:hidden">
              <h1 className="text-xl font-bold text-white">Időjárás</h1>
            </div>
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Notification Button */}
            {notificationPermission !== 'granted' && (
              <button
                onClick={onRequestNotifications}
                className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl transition-all duration-300 backdrop-blur-sm border border-white/30 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <Bell className="w-4 h-4" />
                <span className="text-sm font-medium">Értesítések</span>
              </button>
            )}

            {/* PWA Install Button */}
            {!isInstalled && onInstallPWA && (
              <button
                onClick={onInstallPWA}
                className="flex items-center gap-2 px-4 py-2 bg-white text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-semibold"
              >
                <span className="text-lg">📱</span>
                <span className="text-sm">Telepítés</span>
              </button>
            )}

            {isInstalled && (
              <div className="flex items-center gap-2 px-4 py-2 bg-green-500/20 text-white rounded-xl border border-green-400/30 backdrop-blur-sm">
                <span className="text-lg">✓</span>
                <span className="text-sm font-medium">Telepítve</span>
              </div>
            )}

            {/* User Menu */}
            <button className="p-2 hover:bg-white/20 rounded-xl transition-all duration-300">
              <User className="w-5 h-5 text-white" />
            </button>

            <button className="p-2 hover:bg-white/20 rounded-xl transition-all duration-300">
              <Settings className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-white hover:bg-white/20 rounded-xl transition-all duration-300"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/20 bg-indigo-700/95 backdrop-blur-lg">
          <div className="px-4 py-3 space-y-3">
            {notificationPermission !== 'granted' && (
              <button
                onClick={() => {
                  onRequestNotifications();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white/20 hover:bg-white/30 text-white rounded-xl transition-all duration-300"
              >
                <Bell className="w-5 h-5" />
                <span className="font-medium">Értesítések engedélyezése</span>
              </button>
            )}

            {!isInstalled && onInstallPWA && (
              <button
                onClick={() => {
                  onInstallPWA();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all duration-300 font-semibold"
              >
                <span className="text-lg">📱</span>
                <span>Telepítés</span>
              </button>
            )}

            <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all duration-300">
              <Settings className="w-5 h-5" />
              <span>Beállítások</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;