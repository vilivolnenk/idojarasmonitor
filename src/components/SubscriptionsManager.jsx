// src/components/SubscriptionsManager.jsx
import React, { useState, useEffect } from "react";
import { Plus, Trash2, Bell, BellOff } from "lucide-react";
import {
  createSubscription,
  getUserSubscriptions,
} from "../services/weatherService";
import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../config/firebase.config";

const SubscriptionsManager = ({ userId = "demo-user" }) => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    city: "",
    checkInterval: 60,
    tempMin: -10,
    tempMax: 35,
    windSpeedMax: 50,
    precipitationAlert: true,
    notifications: true,
  });

 useEffect(() => {
  loadSubscriptions();
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [userId]);

  const loadSubscriptions = async () => {
    try {
      setLoading(true);
      const data = await getUserSubscriptions(userId);
      setSubscriptions(data);
    } catch (error) {
      console.error("Előfizetések betöltés hiba:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.city.trim()) {
      alert("Kérlek add meg a város nevét!");
      return;
    }

    try {
      setLoading(true);
      await createSubscription({
        ...formData,
        userId,
      });

      // Form reset
      setFormData({
        city: "",
        checkInterval: 60,
        tempMin: -10,
        tempMax: 35,
        windSpeedMax: 50,
        precipitationAlert: true,
        notifications: true,
      });

      setShowForm(false);
      await loadSubscriptions();
      alert("✅ Előfizetés sikeresen létrehozva!");
    } catch (error) {
      console.error("Előfizetés hiba:", error);
      alert("❌ Hiba történt az előfizetés létrehozása során.");
    } finally {
      setLoading(false);
    }
  };

  const toggleSubscription = async (subscriptionId, currentStatus) => {
    try {
      const docRef = doc(db, "subscriptions", subscriptionId);
      await updateDoc(docRef, {
        active: !currentStatus,
      });
      await loadSubscriptions();
    } catch (error) {
      console.error("Előfizetés módosítás hiba:", error);
    }
  };

  const deleteSubscription = async (subscriptionId) => {
    if (!window.confirm("Biztosan törlöd ezt az előfizetést?")) {
      return;
    }

    try {
      const docRef = doc(db, "subscriptions", subscriptionId);
      await deleteDoc(docRef);
      await loadSubscriptions();
      alert("✅ Előfizetés törölve!");
    } catch (error) {
      console.error("Előfizetés törlés hiba:", error);
      alert("❌ Hiba történt a törlés során.");
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="space-y-6">
      {/* Új előfizetés gomb */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">
          Előfizetések kezelése
        </h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Új előfizetés
        </button>
      </div>

      {/* Előfizetés form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Új előfizetés létrehozása
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {/* Város */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Város neve *
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => handleInputChange("city", e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="pl. Budapest, London"
                  required
                />
              </div>

              {/* Ellenőrzési intervallum */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ellenőrzés gyakorisága (perc)
                </label>
                <select
                  value={formData.checkInterval}
                  onChange={(e) =>
                    handleInputChange("checkInterval", parseInt(e.target.value))
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value={15}>15 perc</option>
                  <option value={30}>30 perc</option>
                  <option value={60}>1 óra</option>
                  <option value={120}>2 óra</option>
                  <option value={360}>6 óra</option>
                </select>
              </div>

              {/* Min hőmérséklet */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum hőmérséklet (°C)
                </label>
                <input
                  type="number"
                  value={formData.tempMin}
                  onChange={(e) =>
                    handleInputChange("tempMin", parseInt(e.target.value))
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              {/* Max hőmérséklet */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Maximum hőmérséklet (°C)
                </label>
                <input
                  type="number"
                  value={formData.tempMax}
                  onChange={(e) =>
                    handleInputChange("tempMax", parseInt(e.target.value))
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              {/* Max szélsebesség */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Maximum szélsebesség (km/h)
                </label>
                <input
                  type="number"
                  value={formData.windSpeedMax}
                  onChange={(e) =>
                    handleInputChange("windSpeedMax", parseInt(e.target.value))
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              {/* Checkboxok */}
              <div className="space-y-3">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.precipitationAlert}
                    onChange={(e) =>
                      handleInputChange("precipitationAlert", e.target.checked)
                    }
                    className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="ml-3 text-sm font-medium text-gray-700">
                    🌧️ Csapadék riasztás
                  </span>
                </label>

                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.notifications}
                    onChange={(e) =>
                      handleInputChange("notifications", e.target.checked)
                    }
                    className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="ml-3 text-sm font-medium text-gray-700">
                    🔔 Push értesítések
                  </span>
                </label>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-400"
              >
                {loading ? "Mentés..." : "✓ Előfizetés létrehozása"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Mégse
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Előfizetések lista */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">
          Aktív előfizetések ({subscriptions.length})
        </h3>

        {loading && subscriptions.length === 0 ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : subscriptions.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Bell className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg">Még nincs előfizetésed</p>
            <p className="text-sm mt-2">Hozz létre egyet a fenti gombbal!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {subscriptions.map((sub) => (
              <div
                key={sub.id}
                className={`p-5 border-2 rounded-xl transition-all ${
                  sub.active
                    ? "border-indigo-300 bg-indigo-50"
                    : "border-gray-200 bg-gray-50"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h4 className="text-lg font-bold text-gray-800">
                        📍 {sub.city}
                      </h4>
                      {sub.active ? (
                        <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                          ✓ Aktív
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-gray-200 text-gray-600 text-xs font-semibold rounded-full">
                          ✗ Inaktív
                        </span>
                      )}
                    </div>

                    <div className="grid md:grid-cols-2 gap-2 text-sm text-gray-600">
                      <div>
                        ⏱️ Ellenőrzés: <strong>{sub.checkInterval} perc</strong>
                      </div>
                      <div>
                        🌡️ Hőmérséklet:{" "}
                        <strong>
                          {sub.tempMin}°C - {sub.tempMax}°C
                        </strong>
                      </div>
                      <div>
                        💨 Max szél: <strong>{sub.windSpeedMax} km/h</strong>
                      </div>
                      <div>
                        🌧️ Csapadék:{" "}
                        <strong>
                          {sub.precipitationAlert ? "Igen" : "Nem"}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => toggleSubscription(sub.id, sub.active)}
                      className={`p-2 rounded-lg transition-colors ${
                        sub.active
                          ? "bg-green-100 text-green-700 hover:bg-green-200"
                          : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                      }`}
                      title={sub.active ? "Kikapcsolás" : "Bekapcsolás"}
                    >
                      {sub.active ? (
                        <Bell className="w-5 h-5" />
                      ) : (
                        <BellOff className="w-5 h-5" />
                      )}
                    </button>
                    <button
                      onClick={() => deleteSubscription(sub.id)}
                      className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                      title="Törlés"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SubscriptionsManager;
