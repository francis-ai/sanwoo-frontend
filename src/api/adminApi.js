import { apiRequest, unwrapList, unwrapResource } from "./client.js";

export const adminApi = {
  async paymentSettings() {
    return unwrapResource(await apiRequest("/admin/payment-settings"), "payment settings");
  },
  async savePaymentSettings(settings) {
    return unwrapResource(await apiRequest("/admin/payment-settings", {
      method: "PUT",
      body: JSON.stringify(settings),
    }), "payment settings");
  },
  async payments() {
    return unwrapList(await apiRequest("/admin/payments"), "payments");
  },
  async retryPayout(paymentId) {
    return unwrapResource(await apiRequest(`/admin/payments/${encodeURIComponent(paymentId)}/retry-payout`, {
      method: "POST",
      body: JSON.stringify({}),
    }), "payout retry");
  },
};
