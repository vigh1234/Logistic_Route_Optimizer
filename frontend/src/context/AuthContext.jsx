import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as authApi from "../api/authApi";
import { setAuthToken, setUnauthorizedHandler, tokenStore } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(tokenStore.get);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const logout = useCallback(() => {
    tokenStore.clear();
    setAuthToken(null);
    setToken(null);
    setUser(null);
  }, []);

  const startSession = useCallback((session) => {
    tokenStore.set(session.token);
    setAuthToken(session.token);
    setUser(session.user);
    setToken(session.token);
  }, []);

  useEffect(() => setUnauthorizedHandler(logout), [logout]);

  // Restore the session after a page reload.
  useEffect(() => {
    if (!token || user) return;
    setError(null);
    authApi.fetchCurrentUser().then(setUser, (caught) => {
      if (caught.status !== 401) setError(caught);
    });
  }, [token, user, attempt]);

  // Pick up a role change (Team page or make-admin) when the person returns to this tab.
  useEffect(() => {
    if (!token) return undefined;
    const refresh = () => authApi.fetchCurrentUser().then((latest) => {
      setUser((current) => (current?._id === latest._id && current.role !== latest.role ? latest : current));
    }, () => {});
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [token]);

  const value = useMemo(() => ({
    token,
    user,
    error,
    loading: Boolean(token) && !user,
    retry: () => setAttempt((n) => n + 1),
    login: async (credentials) => startSession(await authApi.login(credentials)),
    signup: async (details) => startSession(await authApi.signup(details)),
    refreshUser: () => authApi.fetchCurrentUser().then(setUser, () => {}),
    logout
  }), [token, user, error, startSession, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
