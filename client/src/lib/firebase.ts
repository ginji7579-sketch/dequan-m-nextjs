import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

// Google 登入用同網域 authDomain：iOS Chrome/Safari 會擋跨網域
// (dequan-m.firebaseapp.com) 的 redirect 登入，造成 auth/internal-error。
// vercel.json 已把 /__/auth/* 代理到 Firebase，授權網域也已加入。
const host = typeof window !== "undefined" ? window.location.hostname : "";
const authDomain =
  host === "www.dequan-m.com" || host === "dequan-m.com"
    ? "www.dequan-m.com"
    : import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "dequan-m.firebaseapp.com";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "dequan-m",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);

export const analytics =
  typeof window !== "undefined"
    ? isSupported().then((yes) => (yes ? getAnalytics(app) : null))
    : null;

export default app;
