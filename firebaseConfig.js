import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore, 
  enableIndexedDbPersistence,
  CACHE_SIZE_UNLIMITED 
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ✅ HABILITAR CACHE OFFLINE PERSISTENTE
enableIndexedDbPersistence(db, { 
  synchronizeTabs: true,
  cacheSizeBytes: CACHE_SIZE_UNLIMITED 
})
  .then(() => {
    // Cache habilitado com sucesso (silencioso)
  })
  .catch((err) => {
    // Erros de cache são ignorados silenciosamente
    // O app continua funcionando normalmente sem cache persistente
  });

export { auth, db };