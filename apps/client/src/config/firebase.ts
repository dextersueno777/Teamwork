import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

// Your Firebase configuration
// Replace these with your actual Firebase project credentials
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || '',
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.REACT_APP_FIREBASE_APP_ID || ''
};

const requiredFirebaseKeys = [
  'REACT_APP_FIREBASE_API_KEY',
  'REACT_APP_FIREBASE_AUTH_DOMAIN',
  'REACT_APP_FIREBASE_PROJECT_ID',
  'REACT_APP_FIREBASE_APP_ID',
];

const missingFirebaseKeys = requiredFirebaseKeys.filter((key) => {
  const value = process.env[key];
  return typeof value !== 'string' || value.trim().length === 0;
});

const hasRequiredFirebaseConfig = missingFirebaseKeys.length === 0;

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

export let firebaseInitErrorMessage: string | null = null;
export const firebaseEnabled = hasRequiredFirebaseConfig;

if (hasRequiredFirebaseConfig) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (error: any) {
    firebaseInitErrorMessage = error?.message || 'Failed to initialize Firebase.';
    console.warn('Firebase initialization failed. Running in limited mode:', firebaseInitErrorMessage);
  }
} else {
  firebaseInitErrorMessage =
    `Firebase configuration is missing. Add values for: ${missingFirebaseKeys.join(', ')}`;
  console.warn(firebaseInitErrorMessage);
}

export { auth, db };
export default app;