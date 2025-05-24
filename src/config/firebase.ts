
// src/config/firebase.ts

import { initializeApp, getApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth, browserLocalPersistence, setPersistence, inMemoryPersistence } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

// Declare global for window properties
declare global {
  interface Window {
    __firebase_config?: string; // JSON string
    __app_id?: string;
  }
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

// Function to perform initialization
function initializeFirebase() {
  // Prevent re-initialization if app instance already exists
  if (getApps().length) {
    app = getApp();
    if (app) {
        auth = getAuth(app);
        db = getFirestore(app);
    }
    // If already initialized by getApp(), no need to re-run full logic unless specifically needed
    // For persistence, it might need to be set again if not done correctly or if context changes
    // but usually getAuth() and getFirestore() on an existing app are sufficient.
    // We will proceed to set persistence if on client.
    if (typeof window !== 'undefined' && auth && !auth.currentUser) { // Check if auth persistence needs to be (re)set
        setPersistence(auth, browserLocalPersistence)
          .then(() => {
            // console.log("Firebase auth persistence set to local (on existing app).");
          })
          .catch((persistenceError) => {
            // console.warn("Warning: Could not set Firebase auth persistence to local (on existing app).", persistenceError);
          });
    }
    return;
  }


  let firebaseConfigToUse: any = null;

  // 1. Try App Hosting config (client-side)
  if (typeof window !== 'undefined' && window.__firebase_config) {
    console.log("Using Firebase configuration from App Hosting (window.__firebase_config).");
    try {
      firebaseConfigToUse = JSON.parse(window.__firebase_config);
    } catch (e) {
      console.error("Failed to parse window.__firebase_config:", e);
    }
  }

  // 2. Try environment variables (client-side during dev, or server-side)
  if (!firebaseConfigToUse) {
    const envConfig = {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID, // Optional
    };
    const isEnvConfigSufficient = envConfig.apiKey && envConfig.authDomain && envConfig.projectId;

    if (isEnvConfigSufficient) {
      console.log("Using Firebase configuration from NEXT_PUBLIC_ environment variables.");
      firebaseConfigToUse = {
        apiKey: envConfig.apiKey,
        authDomain: envConfig.authDomain,
        projectId: envConfig.projectId,
        storageBucket: envConfig.storageBucket,
        messagingSenderId: envConfig.messagingSenderId,
        appId: envConfig.appId,
        ...(envConfig.measurementId && { measurementId: envConfig.measurementId }),
      };
    }
  }

  if (firebaseConfigToUse && typeof firebaseConfigToUse === 'object') {
    try {
      // This check is now at the top to prevent re-initialization of a named app
      // if (!getApps().length) { 
      //    app = initializeApp(firebaseConfigToUse);
      // } else {
      //    app = getApp(); // Default app
      // }
      // Re-evaluating the init flow: if getApps().length is 0, we MUST initialize.
      app = initializeApp(firebaseConfigToUse);


      if (app) {
        auth = getAuth(app);
        db = getFirestore(app);

        // Client-side specific persistence
        if (typeof window !== 'undefined' && auth) {
          setPersistence(auth, browserLocalPersistence)
            .then(() => {
              console.log("Firebase auth persistence set to local.");
            })
            .catch((persistenceError) => {
              console.warn("Warning: Could not set Firebase auth persistence to local.", persistenceError);
            });
        } else if (auth) {
          // Server-side context for client SDK
          // Note: auth.currentUser will be null here unless auth state is managed server-side
          setPersistence(auth, inMemoryPersistence)
            .then(() => console.log("Firebase auth persistence set to in-memory for non-browser context."))
            .catch((err) => console.warn("Failed to set in-memory persistence for non-browser context", err));
        }
      }
    } catch (initializationError) {
      console.error("Error initializing Firebase:", initializationError);
      app = null; // Reset on error
      auth = null;
      db = null;
    }
  } else {
    console.warn(
      "Firebase configuration not found or insufficient. Firebase features will be disabled."
    );
  }
}

// Call initialization when the module is loaded.
initializeFirebase();

export { app, auth, db };
