import { createContext, useContext, useEffect, useState } from 'react';
import { ApiError, onSessionExpired, request } from '../api/client';
import { clearToken, setToken } from '../api/token';

/** @typedef {{name:string, email:string, id:number}} User */
/** @typedef {{ user:User|null, isAuthenticated:boolean, restoring:boolean, restoreError:string, retry:()=>void, authenticate:(register:boolean, fields:any)=>Promise<void>, signOut:()=>Promise<void> }} Auth */
const AuthContext = createContext(/** @type {Auth|null} */ (null));

export function AuthProvider({ children }) {
  const [user, setUser] = useState(/** @type {User|null} */ (null));
  const [restoring, setRestoring] = useState(true);
  const [restoreError, setRestoreError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    async function restore() {
      setRestoring(true);
      setRestoreError('');
      try {
        const session = await request('/auth/session', 'GET');
        if (active) setUser(session.user);
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          setUser(null);
          await clearToken();
        } else setRestoreError(error.message);
      } finally {
        if (active) setRestoring(false);
      }
    }
    restore().catch(error => { if (active) setRestoreError(error.message); });
    const unsubscribe = onSessionExpired(() => setUser(null));
    return () => { active = false; unsubscribe(); };
  }, [attempt]);

  async function authenticate(register, fields) {
    const session = await request(register ? '/auth/register' : '/auth/login', 'POST', fields);
    if (session.token) await setToken(session.token);
    setUser(session.user);
  }

  async function signOut() {
    await request('/auth/logout', 'POST');
    await clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, restoring, restoreError,
      retry: () => setAttempt(n => n + 1), authenticate, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
