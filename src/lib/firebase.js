import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore'

// Settings come from .env (see .env.example), or from GitHub secrets in the deploy workflow.
// Trimmed because a pasted secret can carry a stray newline, which breaks sign-in.
const env = (value) => (value ?? '').trim()
const config = {
  apiKey: env(import.meta.env.VITE_FIREBASE_API_KEY),
  authDomain: env(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
  projectId: env(import.meta.env.VITE_FIREBASE_PROJECT_ID),
  appId: env(import.meta.env.VITE_FIREBASE_APP_ID),
}

export const firebaseReady = Object.values(config).every(Boolean)

const app = firebaseReady ? initializeApp(config) : null

export const auth = app ? getAuth(app) : null

// Offline cache: the app still opens and shows your vehicles without internet,
// and changes made offline are sent when you are back online.
export const db = app
  ? initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    })
  : null

export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })
