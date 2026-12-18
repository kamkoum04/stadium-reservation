"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { auth as authApi } from "@/lib/api";

const AuthCtx = createContext(null);

function decodeUserId(token) {
  // JWT payload is base64url. We try to read userId / id / sub.
  try {
    const [, payload] = token.split(".");
    const json = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    );
    return json.userId || json.id || json.uid || json.sub || null;
  } catch {
    return null;
  }
}

function decodeEmail(token) {
  try {
    const [, payload] = token.split(".");
    const json = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    );
    return json.sub || json.email || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("statium_auth");
      if (raw) setSession(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  const persist = (s) => {
    setSession(s);
    if (s) localStorage.setItem("statium_auth", JSON.stringify(s));
    else localStorage.removeItem("statium_auth");
  };

  const login = useCallback(async (email, password) => {
    const r = await authApi.login(email, password);
    const s = {
      token: r.token,
      refreshToken: r.refreshToken,
      role: r.role,
      email,
      userId: decodeUserId(r.token),
    };
    persist(s);
    return s;
  }, []);

  const register = useCallback(async (form) => {
    await authApi.register(form);
    return login(form.email, form.password);
  }, [login]);

  const logout = useCallback(() => persist(null), []);

  const value = {
    session,
    ready,
    isAuthed: !!session?.token,
    isAdmin: session?.role === "ADMIN",
    email: session?.email || (session?.token ? decodeEmail(session.token) : null),
    userId: session?.userId,
    login,
    register,
    logout,
  };

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const v = useContext(AuthCtx);
  if (!v) throw new Error("useAuth outside AuthProvider");
  return v;
}
