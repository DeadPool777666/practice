import { initializeApp, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";

// Конфигурация Firebase
// Замените эти значения на ваши из Firebase Console
const firebaseConfig = {

  apiKey: "AIzaSyASsvpRz0E7md8QlPQX9xJDHsYp_H3N7kI",

  authDomain: "news-22cbc.firebaseapp.com",

  projectId: "news-22cbc",

  storageBucket: "news-22cbc.firebasestorage.app",

  messagingSenderId: "862273506158",

  appId: "1:862273506158:web:5f32c4537394ebde49cf7f",

  measurementId: "G-K636L7XJ1Q"

};


let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

try {
  // Инициализация Firebase
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  
  console.log("✅ Firebase initialized successfully");
  console.log("📊 Project ID:", firebaseConfig.projectId);
} catch (error: any) {
  // Если приложение уже инициализировано, используем существующее
  if (error.code === 'app/duplicate-app') {
    app = getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    console.log("✅ Using existing Firebase app");
  } else {
    console.error("❌ Firebase initialization error:", error);
    console.error("Please check your .env file and Firebase configuration");
    throw error;
  }
}

// Экспорт сервисов
export { auth, db };
export default app;