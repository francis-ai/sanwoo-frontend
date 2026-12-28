import { apiRequest, unwrapList, unwrapResource } from "./client.js";

export const authApi = {
  async currentUser() {
    return unwrapResource(await apiRequest("/auth/me"), "account");
  },
  async login(credentials) {
    return unwrapResource(await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }), "sign-in");
  },
  async register(details) {
    return unwrapResource(await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(details),
    }), "sign-up");
  },
  async resendVerification(email) {
    return unwrapResource(await apiRequest("/auth/resend-verification", {
      method: "POST",
      body: JSON.stringify({ email }),
    }), "verification email");
  },
  async verifyEmail(token) {
    return unwrapResource(await apiRequest("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    }), "email verification");
  },
  async requestPasswordReset(email) {
    return unwrapResource(await apiRequest("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }), "password reset");
  },
  async resetPassword(token, password) {
    return unwrapResource(await apiRequest("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    }), "password reset");
  },
  async loginWithGoogle(credential) {
    return unwrapResource(await apiRequest("/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    }), "Google sign-in");
  },
  async listBanks() {
    return unwrapList(await apiRequest("/auth/banks"), "banks");
  },
  async saveBankAccount(details) {
    return unwrapResource(await apiRequest("/auth/bank-account", {
      method: "PUT",
      body: JSON.stringify(details),
    }), "payout account");
  },
  async updateProfile(details) {
    return unwrapResource(await apiRequest("/auth/profile", {
      method: "PATCH",
      body: JSON.stringify(details),
    }), "profile");
  },
  async logout() {
    await apiRequest("/auth/logout", { method: "POST" });
  },
};
