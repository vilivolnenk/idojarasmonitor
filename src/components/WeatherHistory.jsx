// src/components/WeatherHistory.jsx
import React, { useState, useEffect } from "react";
import { History, TrendingUp, TrendingDown } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { getHistoricalWeather } from "../services/weatherService";

const WeatherHistory = ({ city = "Budapest" }) => {
  const [historicalData, setHistoricalData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState(24);
  const [viewMode, setViewMode] = useState("chart"); // 'chart' or 'table'

  useEffect(() => {
    loadHistoricalData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, timeRange]);

  const loadHistoricalData = async () => {
    try {
      setLoading(true);
      const data = await getHistoricalWeather(city, timeRange);

      // Adat formázás a grafikonhoz
      const formattedData = data
        .map((item) => ({
          ...item,
          time: new Date(item.timestamp?.toDate()).toLocaleTimeString("hu-HU", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          fullDate: new Date(item.timestamp?.toDate()).toLocaleString("hu-HU"),
        }))
        .reverse();

      setHistoricalData(formattedData);
    } catch (error) {
      console.error("Historikus adatok betöltés hiba:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    if (historicalData.length === 0) return null;

    const temps = historicalData.map((d) => d.temperature);
    const winds = historicalData.map((d) => d.windSpeed);
    const humidities = historicalData.map((d) => d.humidity);

    return {
      temperature: {
        avg: (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1),
        min: Math.min(...temps).toFixed(1),
        max: Math.max(...temps).toFixed(1),
        trend: temps[temps.length - 1] > temps[0] ? "up" : "down",
      },
      windSpeed: {
        avg: (winds.reduce((a, b) => a + b, 0) / winds.length).toFixed(1),
        max: Math.max(...winds).toFixed(1),
      },
      humidity: {
        avg: (
          humidities.reduce((a, b) => a + b, 0) / humidities.length
        ).toFixed(0),
      },
    };
  };

  const stats = calculateStats();

  if (loading && historicalData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Fejléc és szűrők */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <History className="w-6 h-6 text-indigo-600" />
            <h2 className="text-2xl font-bold text-gray-800">
              Historikus adatok - {city}
            </h2>
          </div>

          <div className="flex gap-3">
            {/* Időtartam választó */}
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(parseInt(e.target.value))}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value={6}>6 óra</option>
              <option value={12}>12 óra</option>
              <option value={24}>24 óra</option>
              <option value={48}>48 óra</option>
              <option value={168}>7 nap</option>
            </select>

            {/* Nézet választó */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode("chart")}
                className={`px-4 py-1 rounded transition-colors ${
                  viewMode === "chart"
                    ? "bg-white text-indigo-600 shadow"
                    : "text-gray-600"
                }`}
              >
                📊 Grafikon
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={`px-4 py-1 rounded transition-colors ${
                  viewMode === "table"
                    ? "bg-white text-indigo-600 shadow"
                    : "text-gray-600"
                }`}
              >
                📋 Táblázat
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Statisztikák */}
      {stats && (
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Hőmérséklet</h3>
              {stats.temperature.trend === "up" ? (
                <TrendingUp className="w-5 h-5 text-green-500" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-500" />
              )}
            </div>
            <div className="text-3xl font-bold text-gray-800 mb-1">
              {stats.temperature.avg}°C
            </div>
            <div className="text-sm text-gray-500">
              Min: {stats.temperature.min}°C | Max: {stats.temperature.max}°C
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">
              Szélsebesség
            </h3>
            <div className="text-3xl font-bold text-gray-800 mb-1">
              {stats.windSpeed.avg} km/h
            </div>
            <div className="text-sm text-gray-500">
              Max: {stats.windSpeed.max} km/h
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">
              Páratartalom
            </h3>
            <div className="text-3xl font-bold text-gray-800 mb-1">
              {stats.humidity.avg}%
            </div>
            <div className="text-sm text-gray-500">Átlag</div>
          </div>
        </div>
      )}

      {/* Grafikon nézet */}
      {viewMode === "chart" && historicalData.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            Időjárás változása
          </h3>

          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 12 }}
                interval="preserveStartEnd"
              />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="temperature"
                stroke="#ef4444"
                name="Hőmérséklet (°C)"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="humidity"
                stroke="#3b82f6"
                name="Páratartalom (%)"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="windSpeed"
                stroke="#10b981"
                name="Szélsebesség (km/h)"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Táblázat nézet */}
      {viewMode === "table" && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            Részletes adatok
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">
                    Időpont
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">
                    Hőmérséklet
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">
                    Páratartalom
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">
                    Szélsebesség
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">
                    Állapot
                  </th>
                </tr>
              </thead>
              <tbody>
                {historicalData.slice(0, 50).map((data, index) => (
                  <tr
                    key={index}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {data.fullDate}
                    </td>
                    <td className="py-3 px-4 text-sm font-medium text-gray-800">
                      {data.temperature.toFixed(1)}°C
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {data.humidity.toFixed(0)}%
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {data.windSpeed.toFixed(1)} km/h
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600 capitalize">
                      {data.condition || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {historicalData.length > 50 && (
            <p className="text-sm text-gray-500 mt-4 text-center">
              Csak az első 50 rekord látható. Szűkítsd az időtartamot több
              részletért.
            </p>
          )}
        </div>
      )}

      {historicalData.length === 0 && !loading && (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <History className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg text-gray-500">
            Nincs elérhető historikus adat erre az időszakra
          </p>
        </div>
      )}
    </div>
  );
};

export default WeatherHistory;
