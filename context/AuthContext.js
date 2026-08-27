import { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // On launch, restore a saved token and confirm it's still valid — a token
  // could've been revoked (user deactivated) since the app was last opened.
  useEffect(() => {
    (async () => {
      const saved = await api.getToken();
      if (saved) {
        try {
          const me = await api.getMe(saved);
          setToken(saved);
          setUser(me);
        } catch (e) {
          await api.clearToken();
        }
      }
      setIsLoading(false);
    })();
  }, []);

  async function signIn(email, password) {
    const loggedInUser = await api.login(email, password);
    const savedToken = await api.getToken();
    setToken(savedToken);
    setUser(loggedInUser);
  }

  async function signOut() {
    await api.clearToken();
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, isLoading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
