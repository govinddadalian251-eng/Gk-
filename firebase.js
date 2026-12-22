// Firebase SDK v10+ (CDN). अपनी Firebase Console की Web App config यहाँ भरें।
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBgYkJ-WTU1Nmtmh9BQFAlXbMxmqX-VxJ8",
  authDomain: "databas-733d0.firebaseapp.com",
  projectId: "databas-733d0",
  storageBucket: "databas-733d0.firebasestorage.app",
  messagingSenderId: "907511291214",
  appId: "1:907511291214:web:527e9433057d933204121f",
  measurementId: "G-MQJMVDQHNK"
};

if (firebaseConfig.apiKey.startsWith("अपना_") ||
    firebaseConfig.messagingSenderId.startsWith("अपना_") ||
    firebaseConfig.appId.startsWith("अपना_")) {
  console.warn("Firebase Web App config अधूरा है। firebase.js में Firebase Console से वास्तविक config भरें।");
}

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
