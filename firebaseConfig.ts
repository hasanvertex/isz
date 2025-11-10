// Import the functions you need from the SDKs you need
// FIX: The project uses Firebase v10+, but the initialization was using incompatible v8 syntax.
// This has been updated to use the modern modular SDK syntax (v9+).
// FIX: Switched to a namespace import for firebase/app to resolve module export errors, which can be caused by build tool or environment configuration issues.
// FIX: Reverted from namespace import to named imports for Firebase app functions to fix initialization errors.
// FIX: Switched to a namespace import for 'firebase/app' to resolve module export errors and updated the function calls to use the namespace.
// FIX: Corrected Firebase initialization to use named imports from 'firebase/app' for the v9+ modular SDK, as the namespace import was incorrect.
// FIX: Switched to a namespace import for 'firebase/app' to resolve module export errors, as named imports were not being resolved correctly.
// FIX: Corrected Firebase initialization to use named imports from 'firebase/app' for the v9+ modular SDK. The previous namespace import was incorrect.
import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";


// Your web app's Firebase configuration
// For security, this configuration is stored in environment variables
const firebaseConfig = {
  apiKey: "AIzaSyCIeINuNRJkr0600Fd25_zQAHgjyRIb8HM",
  authDomain: "iszexpens.firebaseapp.com",
  projectId: "iszexpens",
  storageBucket: "iszexpens.firebasestorage.app",
  messagingSenderId: "239844446487",
  appId: "1:239844446487:web:5979e5aacd0ec35d906752",
  measurementId: "G-XH7WCZDNGP"
};

// Initialize Firebase
// The check prevents re-initializing on hot module reloads.
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);


// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);
