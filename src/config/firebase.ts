import { initializeApp, getApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth, browserLocalPersistence, setPersistence } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

// These are expected to be set globally by Firebase App Hosting
declare global {
  interface Window {
    __firebase_config?: string; // JSON string
    __app_id?: string;
  }
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

try {
  if (typeof window !== 'undefined') {
    const firebaseConfigString = window.__firebase_config;
    if (firebaseConfigString) {
      const firebaseConfig = JSON.parse(firebaseConfigString);
      if (firebaseConfig && typeof firebaseConfig === 'object') {
        if (!getApps().length) {
          app = initializeApp(firebaseConfig);
        } else {
          app = getApp();
        }

        if (app) {
          const localAuth = getAuth(app);
          // Set persistence to local to keep user signed in
          setPersistence(localAuth, browserLocalPersistence)
            .then(() => {
              auth = localAuth;
            })
            .catch((error) => {
              console.error("Error setting auth persistence:", error);
              // Fallback to default (session) persistence if local fails
              auth = localAuth;
            });
          db = getFirestore(app);
        }
      } else {
        console.error("Firebase config is not a valid object:", firebaseConfig);
      }
    } else {
      console.error("Firebase config string (__firebase_config) not found on window object.");
    }
  }
} catch (error) {
  console.error("Error initializing Firebase:", error);
}

// Export potentially null values, components using them should handle this
export { app, auth, db };
