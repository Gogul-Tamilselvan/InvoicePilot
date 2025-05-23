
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

// Attempt to build a config from environment variables for local development
const localDevFirebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID, // Optional
};

const isLocalDevConfigSufficient = 
  localDevFirebaseConfig.apiKey &&
  localDevFirebaseConfig.authDomain &&
  localDevFirebaseConfig.projectId; // Check a few essential keys

try {
  if (typeof window !== 'undefined') {
    let firebaseConfigToUse: any = null;
    const windowConfigString = window.__firebase_config;

    if (windowConfigString) {
      console.log("Using Firebase configuration from App Hosting (window.__firebase_config).");
      firebaseConfigToUse = JSON.parse(windowConfigString);
    } else if (process.env.NODE_ENV === 'development' && isLocalDevConfigSufficient) {
      console.log("Using local Firebase configuration from NEXT_PUBLIC_ environment variables.");
      firebaseConfigToUse = {
        apiKey: localDevFirebaseConfig.apiKey,
        authDomain: localDevFirebaseConfig.authDomain,
        projectId: localDevFirebaseConfig.projectId,
        storageBucket: localDevFirebaseConfig.storageBucket,
        messagingSenderId: localDevFirebaseConfig.messagingSenderId,
        appId: localDevFirebaseConfig.appId,
        ...(localDevFirebaseConfig.measurementId && { measurementId: localDevFirebaseConfig.measurementId }),
      };
    }

    if (firebaseConfigToUse && typeof firebaseConfigToUse === 'object') {
      if (!getApps().length) {
        app = initializeApp(firebaseConfigToUse);
      } else {
        app = getApp();
      }

      if (app) {
        auth = getAuth(app); // Assign auth immediately
        db = getFirestore(app);

        // Attempt to set persistence, but auth object is already available
        setPersistence(auth, browserLocalPersistence)
          .then(() => {
            // Persistence set successfully
            console.log("Firebase auth persistence set to local.");
          })
          .catch((persistenceError) => {
            console.warn("Warning: Could not set Firebase auth persistence to local. User session might not persist across browser sessions.", persistenceError);
            // auth is still valid, just using default (session) persistence or whatever Firebase defaults to if this fails.
          });
      }
    } else {
      console.warn(
        "Firebase configuration not found or insufficient. " +
        "If running on App Hosting, ensure '__firebase_config' is correctly injected. " +
        "For local development, set the required 'NEXT_PUBLIC_FIREBASE_*' environment variables. " +
        "Firebase features will be disabled."
      );
    }
  }
} catch (initializationError) {
  console.error("Error initializing Firebase:", initializationError);
  app = null;
  auth = null;
  db = null;
}

// Export potentially null values, components using them should handle this
export { app, auth, db };
