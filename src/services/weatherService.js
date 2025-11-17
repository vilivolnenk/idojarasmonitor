// src/services/weatherService.js
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  Timestamp,
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, functions } from "../config/firebase.config";

// Firestore kollekciók
const WEATHER_COLLECTION = "weatherData";
const SUBSCRIPTIONS_COLLECTION = "subscriptions";
const ALERTS_COLLECTION = "alerts";

// Cloud Function hívása időjárás lekéréshez
export const fetchWeatherData = async (city) => {
  try {
    const fetchWeather = httpsCallable(functions, "fetchWeatherData");
    const result = await fetchWeather({ city });
    return result.data;
  } catch (error) {
    console.error("Időjárás lekérés hiba:", error);
    throw error;
  }
};

// Időjárás adat mentése Firestore-ba
export const saveWeatherData = async (weatherData) => {
  try {
    const docRef = await addDoc(collection(db, WEATHER_COLLECTION), {
      ...weatherData,
      timestamp: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Időjárás mentés hiba:", error);
    throw error;
  }
};

// Historikus adatok lekérése
export const getHistoricalWeather = async (city, hours = 24) => {
  try {
    const startTime = Timestamp.fromDate(
      new Date(Date.now() - hours * 60 * 60 * 1000),
    );

    const q = query(
      collection(db, WEATHER_COLLECTION),
      where("city", "==", city),
      where("timestamp", ">=", startTime),
      orderBy("timestamp", "desc"),
      limit(100),
    );

    const querySnapshot = await getDocs(q);
    const data = [];
    querySnapshot.forEach((doc) => {
      data.push({ id: doc.id, ...doc.data() });
    });

    return data;
  } catch (error) {
    console.error("Historikus adatok lekérés hiba:", error);
    throw error;
  }
};

// Előfizetés létrehozása
export const createSubscription = async (subscriptionData) => {
  try {
    const docRef = await addDoc(collection(db, SUBSCRIPTIONS_COLLECTION), {
      ...subscriptionData,
      createdAt: Timestamp.now(),
      active: true,
    });
    return docRef.id;
  } catch (error) {
    console.error("Előfizetés létrehozás hiba:", error);
    throw error;
  }
};

// Felhasználó előfizetéseinek lekérése
export const getUserSubscriptions = async (userId) => {
  try {
    const q = query(
      collection(db, SUBSCRIPTIONS_COLLECTION),
      where("userId", "==", userId),
      orderBy("createdAt", "desc"),
    );

    const querySnapshot = await getDocs(q);
    const subscriptions = [];
    querySnapshot.forEach((doc) => {
      subscriptions.push({ id: doc.id, ...doc.data() });
    });

    return subscriptions;
  } catch (error) {
    console.error("Előfizetések lekérés hiba:", error);
    throw error;
  }
};

// Riasztás mentése
export const saveAlert = async (alertData) => {
  try {
    const docRef = await addDoc(collection(db, ALERTS_COLLECTION), {
      ...alertData,
      timestamp: Timestamp.now(),
      read: false,
    });
    return docRef.id;
  } catch (error) {
    console.error("Riasztás mentés hiba:", error);
    throw error;
  }
};

// Riasztások lekérése
export const getUserAlerts = async (userId, limitCount = 10) => {
  try {
    const q = query(
      collection(db, ALERTS_COLLECTION),
      where("userId", "==", userId),
      orderBy("timestamp", "desc"),
      limit(limitCount),
    );

    const querySnapshot = await getDocs(q);
    const alerts = [];
    querySnapshot.forEach((doc) => {
      alerts.push({ id: doc.id, ...doc.data() });
    });

    return alerts;
  } catch (error) {
    console.error("Riasztások lekérés hiba:", error);
    throw error;
  }
};
