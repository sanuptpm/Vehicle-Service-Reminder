import { Capacitor } from '@capacitor/core'
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, indexedDBLocalPersistence, initializeAuth } from 'firebase/auth'
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore'

// Settings come from .env (see .env.example). Trimmed because a pasted value can carry a stray newline.
const env = (value) => (value ?? '').trim()
const config = {
  apiKey: env(import.meta.env.VITE_FIREBASE_API_KEY),
  authDomain: env(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
  projectId: env(import.meta.env.VITE_FIREBASE_PROJECT_ID),
  appId: env(import.meta.env.VITE_FIREBASE_APP_ID),
}

export const firebaseReady = Object.values(config).every(Boolean)
export const isNative = Capacitor.isNativePlatform()

const app = firebaseReady ? initializeApp(config) : null

// Inside the native iOS/Android WebView, getAuth() can hang; initializeAuth with IndexedDB works everywhere.
export const auth = app ? (isNative ? initializeAuth(app, { persistence: indexedDBLocalPersistence }) : getAuth(app)) : null

// Offline cache: the app opens and shows your vehicles without internet; changes sync when back online.
export const db = app
  ? initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    })
  : null

export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })
