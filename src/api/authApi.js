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
