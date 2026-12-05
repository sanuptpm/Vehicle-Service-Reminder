import { useEffect, useState } from 'react'
import { FirebaseAuthentication } from '@capacitor-firebase/authentication'
import { GoogleAuthProvider, onAuthStateChanged, signInWithCredential, signInWithPopup, signOut } from 'firebase/auth'
import { auth, firebaseReady, googleProvider, isNative } from './firebase.js'

// { user, loading }: loading is true until Firebase says whether someone is signed in
export function useAuth() {
  const [state, setState] = useState({ user: null, loading: firebaseReady })

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (user) => setState({ user, loading: false }))
  }, [])

  return state
}

// Web: Google popup. iOS/Android: native Google sign-in, then hand the token to the Firebase JS SDK
// (popups do not work inside the app's WebView).
export async function signInWithGoogle() {
  if (!isNative) return signInWithPopup(auth, googleProvider)
  const result = await FirebaseAuthentication.signInWithGoogle()
  const idToken = result.credential?.idToken
  if (!idToken) throw new Error('Google sign-in did not return a token.')
  return signInWithCredential(auth, GoogleAuthProvider.credential(idToken))
}

export async function logOut() {
  if (isNative) await FirebaseAuthentication.signOut().catch(() => {})
  await signOut(auth)
}
