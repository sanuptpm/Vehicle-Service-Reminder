import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, firebaseReady, googleProvider } from './firebase.js'

// { user, loading }: loading is true until Firebase says whether someone is signed in
export function useAuth() {
  const [state, setState] = useState({ user: null, loading: firebaseReady })

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (user) => setState({ user, loading: false }))
  }, [])

  return state
}

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider)
export const logOut = () => signOut(auth)
