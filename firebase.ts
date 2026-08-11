import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "burnished-pivot-740ks",
  appId: "1:476001400037:web:17840707bd93bfde56900c",
  apiKey: "AIzaSyAgRmSt0qIxoqSMiUyRAhJiXkqlLFQ8nE4",
  authDomain: "burnished-pivot-740ks.firebaseapp.com",
  storageBucket: "burnished-pivot-740ks.firebasestorage.app",
  messagingSenderId: "476001400037",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Error signing in with Google:", error);
    throw error;
  }
};
