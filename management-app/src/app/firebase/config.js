import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDOEFlJqVRQmSD4hp4c4EIIMaRHV1_pw-4",
  authDomain: "servease-6ce49.firebaseapp.com",
  projectId: "servease-6ce49",
  storageBucket: "servease-6ce49.firebasestorage.app",
  messagingSenderId: "875624104010",
  appId: "1:875624104010:web:7b1755c2b14d3f270a26b3",
  measurementId: "G-BVR97L2473"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
