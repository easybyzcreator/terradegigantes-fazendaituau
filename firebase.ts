import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously, User } from 'firebase/auth';
import { doc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCLICBwUZXC78XmMHvjhDQSVYUS_EAK9y4',
  authDomain: 'app-terra-de-gigantes.firebaseapp.com',
  projectId: 'app-terra-de-gigantes',
  storageBucket: 'app-terra-de-gigantes.firebasestorage.app',
  messagingSenderId: '89975741897',
  appId: '1:89975741897:web:69dee881bfa4336a4cdc18',
  measurementId: 'G-KYNCYKFD8Q',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);

let authInitPromise: Promise<User | null> | null = null;

function waitForInitialAuth(): Promise<User | null> {
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(
      auth,
      (user) => {
        unsub();
        resolve(user);
      },
      () => {
        unsub();
        resolve(null);
      }
    );
  });
}

export async function ensureAnonymousUser(): Promise<User | null> {
  if (auth.currentUser) return auth.currentUser;
  if (!authInitPromise) {
    authInitPromise = (async () => {
      try {
        const existing = await waitForInitialAuth();
        if (existing) return existing;
        const cred = await signInAnonymously(auth);
        return cred.user;
      } catch (err) {
        console.warn('Firebase anonymous auth error:', err);
        return null;
      } finally {
        authInitPromise = null;
      }
    })();
  }
  return authInitPromise;
}

export async function registerAdminAccess(passcode: string): Promise<boolean> {
  const user = await ensureAnonymousUser();
  if (!user) return false;
  try {
    await setDoc(
      doc(db, 'admins', user.uid),
      {
        role: 'admin',
        passcode,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn('Admin Firestore registration error:', err);
    return false;
  }
}
