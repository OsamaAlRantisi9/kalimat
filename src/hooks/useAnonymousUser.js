import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { auth } from '../firebase.js';

// Every visitor gets an anonymous Firebase account, so progress is saved per learner
// without a sign-up form. Firebase remembers it in the browser between visits.
export function useAnonymousUser() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  const signIn = useCallback(() => {
    setError(null);
    signInAnonymously(auth).catch(setError); // on success, onAuthStateChanged below gets the user
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (current) => {
      if (current) setUser(current);
      else signIn();
    });
    return unsubscribe;
  }, [signIn]);

  return { user, error, signIn };
}
