// src/config/firebase.config.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};

// Firebase inicializálás
const app = initializeApp(firebaseConfig);

// Firebase szolgáltatások
export const db = getFirestore(app);
export const functions = getFunctions(app);
export const messaging = getMessaging(app);

// VAPID kulcs a push értesítésekhez
export const vapidKey = process.env.REACT_APP_FIREBASE_VAPID_KEY;

// Push notification token kérése
export const requestNotificationToken = async () => {
  try {
    const token = await getToken(messaging, { vapidKey });
    console.log("FCM Token:", token);
    return token;
  } catch (error) {
    console.error("Token kérés hiba:", error);
    return null;
  }
};

// Előtérben érkező üzenetek kezelése
export const onMessageListener = () =>
  new Promise((resolve) => {
    onMessage(messaging, (payload) => {
      resolve(payload);
    });
  });

export default app;
