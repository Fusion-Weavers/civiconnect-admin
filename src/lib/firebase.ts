// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC5QO4bmKtPAcdC6kOPVJXfx41AT4Lvmrc",
  authDomain: "civic-report-35938.firebaseapp.com",
  projectId: "civic-report-35938",
  storageBucket: "civic-report-35938.firebasestorage.app",
  messagingSenderId: "775694316768",
  appId: "1:775694316768:web:672e202b7f1d4ad3f44c85",
  measurementId: "G-9F0W90VFEN"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Initialize Firebase Analytics
// Conditional initialization to avoid errors in environments where it's not supported
let analytics;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { analytics };
