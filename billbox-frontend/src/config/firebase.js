// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyChIg29O7ZEiaRsNhy5m0RhZg388CasfQI",
  authDomain: "billbox-71505.firebaseapp.com",
  projectId: "billbox-71505",
  storageBucket: "billbox-71505.firebasestorage.app",
  messagingSenderId: "430343469650",
  appId: "1:430343469650:web:2cb8dadf7300bc9ed4fd8b",
  measurementId: "G-9WBGVTQXRE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Export Firebase services
export { app, analytics, auth, db, storage };

// Export default app for backward compatibility
export default app;
