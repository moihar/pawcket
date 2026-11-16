
import { initializeApp, getApps, getApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBkL4APEVdm29LI1yMNxlFB4NPDRwGACsY",
  authDomain: "pawcket-3548a.firebaseapp.com",
  databaseURL: "https://pawcket-3548a-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "pawcket-3548a",
  storageBucket: "pawcket-3548a.firebasestorage.app",
  messagingSenderId: "946262320437",
  appId: "1:946262320437:web:863c85d49f29ffe273d87c"
};

const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApp();


export const auth = getAuth(app);
export const db = getDatabase(app);
