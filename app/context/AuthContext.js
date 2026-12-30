"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";
import { apiRequest, getStoredToken, setStoredToken } from "../lib/api";
import { authClient } from "../lib/auth-client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const refreshUser = useCallback(async () => {
    const storedToken = getStoredToken();

    if (storedToken) {
      try {
        setToken(storedToken);
        const res = await apiRequest("/auth/me");
        if (res?.user) {
          setUser(res.user);
          return res.user;
        }
      } catch (err) {
        if (err?.status === 401) {
          setStoredToken(null);
          setToken(null);
          setUser(null);
        }
      }
    }

    // Fallback: Check BetterAuth session (for Google OAuth callback hydration)
    try {
      const sessionRes = await authClient.getSession();
      const sessionData = sessionRes?.data || sessionRes;
      if (sessionData?.user?.email) {
        const sessionToken = sessionData?.session?.token || "";
        const syncRes = await apiRequest("/auth/oauth-sync", {
          method: "POST",
          body: JSON.stringify({ sessionToken }),
        });
        if (syncRes?.token && syncRes?.user) {
          setStoredToken(syncRes.token);
          setToken(syncRes.token);
          setUser(syncRes.user);
          return syncRes.user;
        }
      }
    } catch {
      // No active BetterAuth session
    }

    setUser(null);
    setToken(null);
    return null;
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await refreshUser();
      if (active) {
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshUser]);

  const login = async (email, password) => {
    const res = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (res?.token && res?.user) {
      setStoredToken(res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const register = async (payload) => {
    const res = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (res?.token && res?.user) {
      setStoredToken(res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const loginWithGoogle = async (callbackURL = "/dashboard/user") => {
    await authClient.signIn.social({
      provider: "google",
      callbackURL,
    });
  };

  const updateProfile = async (updates) => {
    const res = await apiRequest("/users/profile", {
      method: "PATCH",
      body: JSON.stringify(updates),
    });
    if (res?.user) {
      setUser(res.user);
    }
    return res;
  };

  const logout = async () => {
    try {
      await authClient.signOut().catch(() => {});
    } catch {}
    setStoredToken(null);
    setToken(null);
    setUser(null);
    router.push("/");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        loginWithGoogle,
        updateProfile,
        logout,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
