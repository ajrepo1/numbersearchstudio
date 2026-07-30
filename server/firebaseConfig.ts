import fs from 'fs';
import path from 'path';

export interface FirebaseAppletConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId: string;
  storageBucket: string;
  messagingSenderId: string;
  measurementId: string;
  oAuthClientId: string;
  recaptchaSiteKey: string;
}

const DEFAULT_CONFIG: FirebaseAppletConfig = {
  projectId: process.env.FIREBASE_PROJECT_ID || 'number-search-studio',
  appId: process.env.FIREBASE_APP_ID || '1:1035169213366:web:8027ff07db81c0ecad2f17',
  apiKey: process.env.FIREBASE_API_KEY || 'AIzaSyDpfdiMGO609NLJiLJ0bx1C4HC94KyHhVg',
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || 'number-search-studio.firebaseapp.com',
  firestoreDatabaseId: process.env.FIREBASE_DATABASE_ID || 'ai-studio-numbersearchstud-787fc9b9-6369-4ecc-8b36-6a4da2b3c8c9',
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'number-search-studio.firebasestorage.app',
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '1035169213366',
  measurementId: '',
  oAuthClientId: '1035169213366-7nhihedg6230kjm2smg04e58u2s617vm.apps.googleusercontent.com',
  recaptchaSiteKey: ''
};

function loadConfig(): FirebaseAppletConfig {
  try {
    const possiblePaths = [
      path.resolve(process.cwd(), 'firebase-applet-config.json'),
      path.resolve(__dirname, '../firebase-applet-config.json'),
      path.resolve(__dirname, '../../firebase-applet-config.json')
    ];
    for (const configPath of possiblePaths) {
      if (fs.existsSync(configPath)) {
        const raw = fs.readFileSync(configPath, 'utf8');
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_CONFIG,
          ...parsed,
          projectId: process.env.FIREBASE_PROJECT_ID || parsed.projectId || DEFAULT_CONFIG.projectId,
          apiKey: process.env.FIREBASE_API_KEY || parsed.apiKey || DEFAULT_CONFIG.apiKey,
          firestoreDatabaseId: process.env.FIREBASE_DATABASE_ID || parsed.firestoreDatabaseId || DEFAULT_CONFIG.firestoreDatabaseId
        };
      }
    }
  } catch (err) {
    console.warn('Failed to read firebase-applet-config.json, using default config:', err);
  }
  return DEFAULT_CONFIG;
}

export const firebaseConfig = loadConfig();
export default firebaseConfig;
