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
  apiKey: 'AIzaSyCdN6aKMTFRV9TI5kSeohxnRv7GNK2FEPY',
  authDomain: 'codevision-e63f7.firebaseapp.com',
  projectId: 'codevision-e63f7',
  storageBucket: 'codevision-e63f7.firebasestorage.app',
  messagingSenderId: '863681572061',
  appId: '1:863681572061:web:90e22d7070f129a0467f34',
  measurementId: 'G-MMKE7TVT76',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

isSupported()
  .then((ok) => {
    if (ok) getAnalytics(app);
  })
  .catch(() => {});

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
  return onAuthStateChanged(auth, (fbUser) => {
    callback(formatFirebaseUser(fbUser));
  });
}

export async function signInWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  return formatFirebaseUser(cred.user);
}

export async function signInWithEmail(email, password, rememberMe = true) {
  await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return formatFirebaseUser(cred.user);
}

export async function signUpWithEmail(name, email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (name) {
    await updateProfile(cred.user, { displayName: name });
  }
  return formatFirebaseUser({ ...cred.user, displayName: name || cred.user.displayName });
}

export async function sendPasswordReset(email) {
  await sendPasswordResetEmail(auth, email);
}

export async function signOutUser() {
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
