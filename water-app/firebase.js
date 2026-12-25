import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyAZjmljPl1P6eIy-UK_KGyqLJztnnwhEFg",
  authDomain: "water-purifier-app-2412.firebaseapp.com",
  projectId: "water-purifier-app-2412",
  storageBucket: "water-purifier-app-2412.firebasestorage.app",
  messagingSenderId: "170008385924",
  appId: "1:170008385924:web:aa350e9986a37ee98925d1",
};

const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
export const db = getFirestore(app);
