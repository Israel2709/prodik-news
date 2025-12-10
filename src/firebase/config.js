// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCJpy4zcp0dNRiRPqGyJBWG7YsiRE9NIrM",
  authDomain: "prodik-news.firebaseapp.com",
  databaseURL: "https://prodik-news-default-rtdb.firebaseio.com",
  projectId: "prodik-news",
  storageBucket: "prodik-news.firebasestorage.app",
  messagingSenderId: "505055128886",
  appId: "1:505055128886:web:20bacb8dc13fc5a396d797"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Realtime Database
export const database = getDatabase(app);

// Initialize Firebase Storage
export const storage = getStorage(app);

// Export the app instance in case it's needed
export default app;

