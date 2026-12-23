import { apiRequest, unwrapResource } from "./client.js";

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
