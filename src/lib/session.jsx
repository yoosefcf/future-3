import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { changePassword as submitPasswordChange, getCurrentUser, login, logout } from './api';

const Session = createContext(null);
const TOKEN_KEY = 'fm-dashboard-token';
const SIGNED_OUT_KEY = 'fm-dashboard-signed-out';
const SESSION_ROUTES = /^\/(?:dashboard|account|login|register)(?:\/|$)/i;

function readStorage(key) {
  try {
    return sessionStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function writeStorage(key, value) {
  try {
    if (value) sessionStorage.setItem(key, value);
    else sessionStorage.removeItem(key);
  } catch {}
}

const loading = { phase: 'loading', user: null, notice: '' };
const signedOut = { phase: 'signed-out', user: null, notice: '' };

export function SessionProvider({ children }) {
  const { pathname } = useLocation();
  const needsSession = SESSION_ROUTES.test(pathname);
  const [session, setSession] = useState(() => (readStorage(TOKEN_KEY) ? loading : signedOut));
  const token = useRef(readStorage(TOKEN_KEY));
  const generation = useRef(0);

  const clearSession = useCallback((notice = '', blockCookieRestore = true) => {
    generation.current += 1;
    token.current = '';
    writeStorage(TOKEN_KEY, '');
    if (blockCookieRestore) writeStorage(SIGNED_OUT_KEY, '1');
    setSession({ phase: 'signed-out', user: null, notice });
  }, []);

  const adoptToken = useCallback((next) => {
    if (!next) return;
    token.current = next;
    writeStorage(TOKEN_KEY, next);
  }, []);

  const mergeUser = useCallback((patch) => {
    if (!patch) return;
    setSession((current) => (current.user ? { ...current, user: { ...current.user, ...patch } } : current));
  }, []);

  const restore = useCallback(async () => {
    const attempt = ++generation.current;
    if (readStorage(SIGNED_OUT_KEY)) {
      setSession({ phase: 'signed-out', user: null, notice: '' });
      return;
    }

    setSession(loading);
    try {
      const { data: user } = await getCurrentUser(token.current);
      if (!user?.role) throw new Error('The server did not return an account.');
      if (generation.current === attempt) setSession({ phase: 'ready', user, notice: '' });
    } catch (error) {
      if (generation.current !== attempt) return;
      if ([401, 403, 404].includes(error.status)) {
        const showError = token.current || error.status === 403;
        clearSession(showError ? error.message : '', Boolean(token.current));
      } else {
        setSession({ phase: 'error', user: null, notice: error.message });
      }
    }
  }, [clearSession]);

  useEffect(() => {
    if (needsSession || readStorage(TOKEN_KEY)) restore();
    else setSession(signedOut);
    return () => { generation.current += 1; };
  }, [needsSession, restore]);

  const reload = useCallback(async () => {
    const { data: user } = await getCurrentUser(token.current);
    if (!user?.role) throw new Error('The server did not return an account.');
    mergeUser(user);
    return user;
  }, [mergeUser]);

  async function signIn(email, password) {
    const attempt = ++generation.current;
    const result = await login(email, password);
    if (!result.token || !result.user?.role) throw new Error('The server did not return a complete session.');
    if (generation.current !== attempt) return;
    adoptToken(result.token);
    writeStorage(SIGNED_OUT_KEY, '');
    setSession({ phase: 'ready', user: result.user, notice: '' });
    getCurrentUser(result.token)
      .then(({ data }) => {
        if (data?.role) mergeUser(data);
      })
      .catch(() => {});
  }

  async function changePassword(currentPassword, newPassword) {
    const result = await submitPasswordChange(currentPassword, newPassword, token.current);
    adoptToken(result?.token);
    if (result?.user) mergeUser(result.user);
    return result;
  }

  async function signOut() {
    let notice = '';
    try {
      await logout(token.current);
    } catch (error) {
      notice = error.message;
    }
    clearSession(notice);
  }

  async function write(action, ...args) {
    const startingSession = generation.current;
    try {
      return await action(...args, token.current);
    } catch (error) {
      if (error.status === 401 && startingSession === generation.current) clearSession(error.message);
      throw error;
    }
  }

  const value = {
    ...session,
    restore,
    reload,
    signIn,
    signOut,
    changePassword,
    write,
    mergeUser,
  };

  return <Session.Provider value={value}>{children}</Session.Provider>;
}

export function useSession() {
  return useContext(Session);
}
