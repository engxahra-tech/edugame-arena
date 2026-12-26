import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import * as A from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import * as D from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// إعدادات مشروعك الحقيقية والجديدة لـ edugame-arena
const cfg = {
  apiKey: "AIzaSyDgRxK74SjkiKzT8OWvSnvUpEJNRQD0CXE",
  authDomain: "edugame-arena-de265.firebaseapp.com",
  // رابط قاعدة البيانات الافتراضي (يمكنك تعديله لاحقاً إذا اخترت خادماً في منطقة أخرى)
  databaseURL: "https://edugame-arena-de265-default-rtdb.firebaseio.com",
  projectId: "edugame-arena-de265",
  storageBucket: "edugame-arena-de265.firebasestorage.app",
  messagingSenderId: "573715691406",
  appId: "1:573715691406:web:53b7d0fc0fbc6eeea656df",
  measurementId: "G-L4RFF74QKH"
};

// التحقق من صحة الإعدادات وتهيئة التطبيق
export const configured = !cfg.apiKey.startsWith("YOUR");
const app = configured ? initializeApp(cfg) : initializeApp({ projectId: "x" });

// تهيئة خدمات المصادقة وقاعدة البيانات Realtime Database
export const auth = A.getAuth(app);
export const db = configured ? D.getDatabase(app) : null;

export { A, D };

// دالة اختصار مريحة للوصول إلى مسارات قاعدة البيانات
export const R = p => D.ref(db, p);

// قائمة الإيموجي اللطيفة الخاصة باللعبة التعليمية
export const ICONS = [..."🦊🐼🐯🦁🐸🐵🐰🐨🐮🐷🐙🦄🐢🦉🐧🐬🦋🐞🦖🐳🦒🐘🦓🐝🐹🐻🐶🐱🦀🐠🦈🦜🐊🦔🦦🦥🦩🦚🦘🐺🐴🦙🦭🐌🦇🐲🦕"];
