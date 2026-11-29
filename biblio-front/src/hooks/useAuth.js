import { useState } from 'react';

const STORAGE_KEY = 'token';

export function useAuth() {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEY));

  const signIn = (newToken) => {
    localStorage.setItem(STORAGE_KEY, newToken);
    setToken(newToken);
  };

  const signOut = () => {
    localStorage.removeItem(STORAGE_KEY);
    setToken(null);
  };

  return { token, signIn, signOut };
}
