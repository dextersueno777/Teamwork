import * as admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

const hasServiceAccountEnv =
  Boolean(process.env.FIREBASE_PROJECT_ID) &&
  Boolean(process.env.FIREBASE_CLIENT_EMAIL) &&
  Boolean(process.env.FIREBASE_PRIVATE_KEY);

// Check if Firebase is already initialized to prevent multiple initializations
if (!admin.apps.length) {
  try {
    if (hasServiceAccountEnv) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
        databaseURL: process.env.FIREBASE_DATABASE_URL,
      });
      console.log('Firebase Admin SDK initialized with service account credentials');
    } else {
      // Development fallback: rely on default credentials or emulator configuration.
      admin.initializeApp();
      console.warn('Firebase Admin SDK initialized without service-account env vars (development fallback).');
    }
  } catch (error) {
    console.error('Error initializing Firebase Admin SDK:', error);
  }
}

// Export Firestore instance for use in other files
export const db = admin.firestore();
export default admin;