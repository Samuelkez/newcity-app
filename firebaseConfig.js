import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyACJ2RSrAGWRD9lfBi2MEX5Jr6ryZykn2E",
  authDomain: "newcityfcboq.firebaseapp.com",
  projectId: "newcityfcboq",
  storageBucket: "newcityfcboq.firebasestorage.app",
  messagingSenderId: "84720283161",
  appId: "1:84720283161:web:56bcb63fe960c681f2c488"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };
