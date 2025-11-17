// src/components/WeatherDashboard.jsx
import React, { useState, useEffect } from "react";
import { Cloud, Sun, CloudRain, Wind, AlertTriangle } from "lucide-react";
import { fetchWeatherData } from "../services/weatherService";

const WeatherDashboard = ({ selectedCity = "Budapest" }) => {
  const [currentWeather, setCurrentWeather] = useState(null);
  const [alerts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadWeatherData();

    // Auto-refresh minden 5 percben
    const interval = setInterval(
      () => {
        loadWeatherData();
      },
      5 * 60 * 1000,
    );

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCity]);

  const loadWeatherData = async () => {
    try {
      setLoading(true);
      const data = await fetchWeatherData(selectedCity);
      setCurrentWeather(data);
    } catch (error) {
      console.error("Időjárás betöltés hiba:", error);
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIcon = (condition) => {
    const iconClass = "w-16 h-16";
    switch (condition?.toLowerCase()) {
      case "clear":
      case "sunny":
        return <Sun className={`${iconClass} text-yellow-400`} />;
      case "rain":
      case "rainy":
        return <CloudRain className={`${iconClass} text-blue-400`} />;
      case "wind":
      case "windy":
        return <Wind className={`${iconClass} text-gray-400`} />;
      default:
        return <Cloud className={`${iconClass} text-gray-400`} />;
    }
  };

  const refreshWeather = async () => {
    await loadWeatherData();
  };

  if (loading && !currentWeather) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Aktuális időjárás kártya */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            Aktuális időjárás
          </h2>
          <button
            onClick={refreshWeather}
            disabled={loading}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Frissítés...
              </span>
            ) : (
              "🔄 Frissítés"
            )}
          </button>
        </div>

        {currentWeather ? (
          <div className="grid md:grid-cols-2 gap-8">
            {/* Fő időjárás info */}
            <div className="flex items-center gap-6">
              {getWeatherIcon(currentWeather.condition)}
              <div>
                <div className="text-5xl font-bold text-gray-800 mb-2">
                  {currentWeather.temperature}°C
                </div>
                <div className="text-xl text-gray-600 font-medium">
                  {currentWeather.city}
                </div>
                <div className="text-gray-500 capitalize">
                  {currentWeather.condition}
                </div>
              </div>
            </div>

            {/* Részletes adatok */}
            <div className="space-y-3">
              <div className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">💧</span>
                  <span className="text-gray-700 font-medium">
                    Páratartalom
                  </span>
                </div>
                <span className="text-xl font-bold text-gray-800">
                  {currentWeather.humidity}%
                </span>
              </div>

              <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">💨</span>
                  <span className="text-gray-700 font-medium">
                    Szélsebesség
                  </span>
                </div>
                <span className="text-xl font-bold text-gray-800">
                  {currentWeather.windSpeed} km/h
                </span>
              </div>

              <div className="flex justify-between items-center p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🌡️</span>
                  <span className="text-gray-700 font-medium">Érzet</span>
                </div>
                <span className="text-xl font-bold text-gray-800">
                  {currentWeather.feelsLike || currentWeather.temperature}°C
                </span>
              </div>

              <div className="text-sm text-gray-500 text-right mt-4">
                Utolsó frissítés:{" "}
                {currentWeather.timestamp
                  ? new Date(currentWeather.timestamp).toLocaleString("hu-HU")
                  : "N/A"}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            Nincs elérhető időjárás adat
          </div>
        )}
      </div>

      {/* Riasztások */}
      {alerts.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-orange-500" />
            Aktív riasztások
          </h2>
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="p-4 bg-orange-50 border-l-4 border-orange-400 rounded-lg"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{alert.city}</p>
                    <p className="text-sm text-gray-700 mt-1">
                      {alert.message}
                    </p>
                  </div>
                  <span className="text-xs text-gray-500 ml-4">
                    {new Date(alert.timestamp).toLocaleTimeString("hu-HU")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default WeatherDashboard;
