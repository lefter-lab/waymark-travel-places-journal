import { createContext, useContext, useEffect, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { supabase } from '../api/supabase';

/** @typedef {{name:string, email:string, id:string}} User */
/** @typedef {{ user:User|null, isAuthenticated:boolean, restoring:boolean, restoreError:string, retry:()=>void, authenticate:(register:boolean, fields:any)=>Promise<void>, signOut:()=>Promise<void> }} Auth */
const AuthContext = createContext(/** @type {Auth|null} */ (null));

function userFrom(session) {
  if (!session?.user) return null;
  return { id: session.user.id, email: session.user.email, name: session.user.user_metadata?.name || '' };
}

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
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (!session) {
          if (active) setUser(null);
          return;
        }
        const { data, error: validationError } = await supabase.auth.getUser();
        if (validationError) {
          if (validationError.status === 401 || validationError.status === 403) {
            await supabase.auth.signOut({ scope: 'local' });
            if (active) setUser(null);
            return;
          }
          throw validationError;
        }
        if (active) setUser(userFrom({ user: data.user }));
      } catch (error) {
        if (active) setRestoreError(error.message);
      } finally {
        if (active) setRestoring(false);
      }
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (active && event !== 'INITIAL_SESSION') setUser(userFrom(session));
    });
    const appState = Platform.OS === 'web' ? null : AppState.addEventListener('change', state => {
      if (state === 'active') supabase.auth.startAutoRefresh();
      else supabase.auth.stopAutoRefresh();
    });
    if (Platform.OS !== 'web' && AppState.currentState === 'active') supabase.auth.startAutoRefresh();
    restore();
    return () => { active = false; subscription.unsubscribe(); appState?.remove(); };
  }, [attempt]);

  async function authenticate(register, fields) {
    const email = fields.email.trim().toLowerCase();
    if (register && fields.password.length < 8) throw new Error('Use at least 8 characters for your password.');
    const result = register
      ? await supabase.auth.signUp({ email, password: fields.password, options: { data: { name: fields.name.trim() } } })
      : await supabase.auth.signInWithPassword({ email, password: fields.password });
    if (result.error) throw result.error;
    if (!result.data.session) throw new Error('Check your email to confirm your account, then sign in.');
    setUser(userFrom(result.data.session));
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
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
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
