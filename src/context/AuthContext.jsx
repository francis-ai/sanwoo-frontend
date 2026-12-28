import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError, isApiConfigured } from "../api/client.js";
import { authApi } from "../api/authApi.js";
import { AuthContext } from "./authContext.js";

const demoModeEnabled = import.meta.env.VITE_DEMO_MODE === "true"
  || (import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE !== "false");
const seededDemoAccounts = [
  {
    email: import.meta.env.VITE_DEMO_ADMIN_EMAIL?.trim().toLowerCase(),
    password: import.meta.env.VITE_DEMO_ADMIN_PASSWORD,
    user: {
      email: import.meta.env.VITE_DEMO_ADMIN_EMAIL?.trim().toLowerCase(),
      name: import.meta.env.VITE_DEMO_ADMIN_NAME || "Sanwoo Admin",
      businessName: "Sanwoo Platform",
      role: "admin",
    },
  },
  {
    email: import.meta.env.VITE_DEMO_BUSINESS_EMAIL?.trim().toLowerCase(),
    password: import.meta.env.VITE_DEMO_BUSINESS_PASSWORD,
    user: {
      email: import.meta.env.VITE_DEMO_BUSINESS_EMAIL?.trim().toLowerCase(),
      name: import.meta.env.VITE_DEMO_BUSINESS_OWNER || "Demo Business Owner",
      businessName: import.meta.env.VITE_DEMO_BUSINESS_NAME || "Amaka Beauty Studio",
      role: "business_owner",
    },
  },
].filter((account) => account.email && account.password);

function requireSupportedRole(account) {
  const user = account?.user ?? account;
  if (!user || !["admin", "business_owner"].includes(user.role)) {
    throw new Error("Your account is missing a supported role. Ask an administrator to check your account access.");
  }
  return user;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(isApiConfigured ? "loading" : "unauthenticated");
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isDemoSession, setIsDemoSession] = useState(false);
  const [demoAccounts, setDemoAccounts] = useState(seededDemoAccounts);

  useEffect(() => {
    if (!isApiConfigured) return undefined;
    let active = true;

    authApi.currentUser()
      .then((currentUser) => {
        if (!active) return;
        setUser(requireSupportedRole(currentUser));
        setIsDemoSession(false);
        setStatus("authenticated");
        setError(null);
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError instanceof ApiError && requestError.status === 401) {
          setUser(null);
          setIsDemoSession(false);
          setStatus("unauthenticated");
          setError(null);
          return;
        }
        setStatus("error");
        setError(requestError);
      });

    return () => { active = false; };
  }, [retryCount]);

  const login = useCallback(async (credentials) => {
    if (isApiConfigured) {
      const currentUser = requireSupportedRole(await authApi.login(credentials));
      setUser(currentUser);
      setIsDemoSession(false);
      setStatus("authenticated");
      setError(null);
      return currentUser;
    }

    if (!demoModeEnabled) {
      throw new Error("Demo sign-in is disabled. Connect the API or explicitly enable VITE_DEMO_MODE for this preview.");
    }

    const email = credentials.email.trim().toLowerCase();
    const account = demoAccounts.find(
      (candidate) => candidate.email === email && candidate.password === credentials.password,
    );
    if (!account) {
      throw new Error("Email or password is incorrect. Use a configured demo account or create a business account.");
    }

    const currentUser = requireSupportedRole(account);
    setUser(currentUser);
    setIsDemoSession(true);
    setStatus("authenticated");
    setError(null);
    return currentUser;
  }, [demoAccounts]);

  const signUp = useCallback(async (details) => {
    if (isApiConfigured) {
      const createdUser = requireSupportedRole(await authApi.register(details));
      if (createdUser.role !== "business_owner") {
        throw new Error("Public sign-up can only create business owner accounts.");
      }
      setUser(createdUser);
      setIsDemoSession(false);
      setStatus("authenticated");
      setError(null);
      return createdUser;
    }

    if (!demoModeEnabled) {
      throw new Error("Sign-up is unavailable until the API is connected or VITE_DEMO_MODE is enabled.");
    }

    const email = details.email.trim().toLowerCase();
    const emailInUse = demoAccounts.some((account) => account.email === email);
    if (emailInUse) throw new Error("An account with this email already exists.");

    const createdUser = {
      name: details.name.trim(),
      businessName: details.businessName.trim(),
      email,
      role: "business_owner",
    };
    setDemoAccounts((accounts) => [...accounts, { email, password: details.password, user: createdUser }]);
    setUser(createdUser);
    setIsDemoSession(true);
    setStatus("authenticated");
    setError(null);
    return createdUser;
  }, [demoAccounts]);

  const loginWithGoogle = useCallback(async (credential) => {
    if (!isApiConfigured) {
      throw new Error("Connect the Sanwoo API to use Google sign-in.");
    }
    const currentUser = requireSupportedRole(await authApi.loginWithGoogle(credential));
    setUser(currentUser);
    setIsDemoSession(false);
    setStatus("authenticated");
    setError(null);
    return currentUser;
  }, []);

  const updateProfile = useCallback(async (details) => {
    let updatedUser;
    if (isApiConfigured) {
      updatedUser = requireSupportedRole(await authApi.updateProfile(details));
    } else {
      if (!user) throw new Error("Sign in again before updating your profile.");
      const email = details.email?.trim().toLowerCase() || user.email;
      if (demoAccounts.some((account) => account.email === email && account.email !== user.email)) {
        throw new Error("An account with this email already exists.");
      }
      updatedUser = {
        ...user,
        ...details,
        email,
      };
      setDemoAccounts((accounts) => accounts.map((account) => (
        account.email === user.email
          ? {
            ...account,
            email: updatedUser.email,
            password: details.password || account.password,
            user: updatedUser,
          }
          : account
      )));
    }

    setUser(updatedUser);
    setError(null);
    return updatedUser;
  }, [demoAccounts, user]);

  const saveBankAccount = useCallback(async (details) => {
    if (!isApiConfigured) {
      throw new Error("Connect the Sanwoo API and configure a payment gateway to verify a bank account.");
    }
    const bankAccount = await authApi.saveBankAccount(details);
    setUser((currentUser) => currentUser ? { ...currentUser, bankAccount } : currentUser);
    return bankAccount;
  }, []);

  const logout = useCallback(async () => {
    if (isApiConfigured && !isDemoSession) await authApi.logout();
    setUser(null);
    setIsDemoSession(false);
    setStatus("unauthenticated");
  }, [isDemoSession]);

  const retry = useCallback(() => {
    setError(null);
    setStatus("loading");
    setRetryCount((count) => count + 1);
  }, []);

  const value = useMemo(() => ({
    user,
    status,
    error,
    login,
    loginWithGoogle,
    signUp,
    saveBankAccount,
    updateProfile,
    logout,
    retry,
    apiConfigured: isApiConfigured,
    demoModeEnabled,
    isDemoSession,
  }), [user, status, error, login, loginWithGoogle, signUp, saveBankAccount, updateProfile, logout, retry, isDemoSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
