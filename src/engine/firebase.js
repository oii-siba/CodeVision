import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const REQUIRED_FIREBASE_ENV = [
  ['VITE_FIREBASE_API_KEY', firebaseConfig.apiKey],
  ['VITE_FIREBASE_AUTH_DOMAIN', firebaseConfig.authDomain],
  ['VITE_FIREBASE_PROJECT_ID', firebaseConfig.projectId],
  ['VITE_FIREBASE_APP_ID', firebaseConfig.appId],
];

const missingFirebaseEnv = REQUIRED_FIREBASE_ENV.filter(([, val]) => !val).map(([key]) => key);

let app = null;
let auth = null;
let googleProvider = null;
let persistencePromise = Promise.resolve();

if (missingFirebaseEnv.length > 0) {
  console.error(
    `[CodeVision] Firebase configuration incomplete. Missing environment variable(s): ${missingFirebaseEnv.join(', ')}. Check your .env file.`
  );
} else {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  persistencePromise = setPersistence(auth, browserLocalPersistence).catch(() => {
    // Fallback gracefully in restricted environments (e.g. third-party storage blocked)
  });

  isSupported()
    .then((ok) => {
      if (ok) getAnalytics(app);
    })
    .catch(() => {});
}

function assertFirebaseAuth() {
  if (!auth) {
    throw new Error(
      `Firebase Authentication is not configured. Missing environment variable(s): ${missingFirebaseEnv.join(', ')}.`
    );
  }
  return auth;
}

function formatFirebaseUser(fbUser) {
  if (!fbUser) return null;
  return {
    uid: fbUser.uid,
    name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Learner',
    email: fbUser.email || '',
    photoURL: fbUser.photoURL || '',
  };
}

export function subscribeAuthState(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  let unsub = () => {};
  let cancelled = false;

  persistencePromise.finally(() => {
    if (cancelled) return;
    unsub = onAuthStateChanged(auth, (fbUser) => {
      callback(formatFirebaseUser(fbUser));
    });
  });

  return () => {
    cancelled = true;
    unsub();
  };
}

export async function signInWithGoogle() {
  const activeAuth = assertFirebaseAuth();
  await persistencePromise;
  await setPersistence(activeAuth, browserLocalPersistence).catch(() => {});
  const cred = await signInWithPopup(activeAuth, googleProvider);
  return formatFirebaseUser(cred.user);
}

export async function signInWithEmail(email, password, rememberMe = true) {
  const activeAuth = assertFirebaseAuth();
  await persistencePromise;
  await setPersistence(activeAuth, rememberMe ? browserLocalPersistence : browserSessionPersistence).catch(() => {});
  const cred = await signInWithEmailAndPassword(activeAuth, email, password);
  return formatFirebaseUser(cred.user);
}

export async function signUpWithEmail(name, email, password) {
  const activeAuth = assertFirebaseAuth();
  await persistencePromise;
  await setPersistence(activeAuth, browserLocalPersistence).catch(() => {});
  const cred = await createUserWithEmailAndPassword(activeAuth, email, password);
  if (name) {
    await updateProfile(cred.user, { displayName: name });
  }
  return formatFirebaseUser({ ...cred.user, displayName: name || cred.user.displayName });
}

export async function sendPasswordReset(email) {
  const activeAuth = assertFirebaseAuth();
  await sendPasswordResetEmail(activeAuth, email);
}

export async function signOutUser() {
  if (!auth) return;
  await signOut(auth);
}

export function mapAuthError(err) {
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      return err?.message || 'Authentication failed. Please try again.';
  }
}
