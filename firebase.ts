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

export function formatFirebaseError(err: unknown): string {
  const errorObj = err as { code?: string; message?: string } | null;
  const code = errorObj?.code || '';
  if (code === 'auth/operation-not-allowed') {
    return 'Autenticação Anônima está desativada no Firebase Console (Authentication → Sign-in method → Anônimo).';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Este domínio não está autorizado no Firebase Console (Authentication → Settings → Authorized domains).';
  }
  if (code === 'auth/network-request-failed') {
    return 'Falha de rede ao conectar ao Firebase. Verifique sua internet ou bloqueadores.';
  }
  if (code === 'permission-denied') {
    return 'Permissão negada pelas regras do Firestore (permission-denied).';
  }
  if (code === 'failed-precondition') {
    return 'Banco Firestore não configurado corretamente ou índice ausente (failed-precondition).';
  }
  if (code === 'not-found') {
    return 'Banco de dados Firestore (default) não encontrado neste projeto.';
  }
  if (code) {
    return `${errorObj?.message || 'Erro ao conectar ao Firebase'} (${code})`;
  }
  return errorObj?.message || 'Erro desconhecido ao conectar ao Firebase.';
}

export async function ensureAnonymousUserWithStatus(): Promise<{
  user: User | null;
  error?: string;
}> {
  if (auth.currentUser) return { user: auth.currentUser };
  try {
    const existing = await waitForInitialAuth();
    if (existing) return { user: existing };
    const cred = await signInAnonymously(auth);
    return { user: cred.user };
  } catch (err) {
    console.error('Firebase anonymous auth error:', err);
    return { user: null, error: formatFirebaseError(err) };
  }
}

export async function ensureAnonymousUser(): Promise<User | null> {
  if (auth.currentUser) return auth.currentUser;
  if (!authInitPromise) {
    authInitPromise = (async () => {
      const { user } = await ensureAnonymousUserWithStatus();
      authInitPromise = null;
      return user;
    })();
  }
  return authInitPromise;
}

export async function registerAdminAccessWithStatus(
  passcode: string
): Promise<{ ok: boolean; error?: string }> {
  const { user, error } = await ensureAnonymousUserWithStatus();
  if (!user) {
    return {
      ok: false,
      error: error || 'Não foi possível iniciar a sessão anônima no Firebase.',
    };
  }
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
    return { ok: true };
  } catch (err) {
    console.error('Admin Firestore registration error:', err);
    return { ok: false, error: formatFirebaseError(err) };
  }
}

export async function registerAdminAccess(passcode: string): Promise<boolean> {
  const res = await registerAdminAccessWithStatus(passcode);
  return res.ok;
}
