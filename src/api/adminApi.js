import { apiRequest, unwrapList, unwrapResource } from "./client.js";

export const adminApi = {
  async summary() {
    return unwrapResource(await apiRequest("/admin/summary"), "admin summary");
  },
  async businesses() {
    return unwrapList(await apiRequest("/admin/businesses"), "businesses");
  },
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
  async activityLogs(category) {
    return unwrapList(await apiRequest(`/admin/activity-logs?category=${encodeURIComponent(category)}&limit=200`), "activity logs");
  },
  async retryPayout(paymentId) {
    return unwrapResource(await apiRequest(`/admin/payments/${encodeURIComponent(paymentId)}/retry-payout`, {
      method: "POST",
      body: JSON.stringify({}),
    }), "payout retry");
  },
  async supportTickets() {
    return unwrapList(await apiRequest("/admin/support/tickets"), "support tickets");
  },
  async updateSupportTicket(ticketId, status) {
    return unwrapResource(await apiRequest(`/admin/support/tickets/${encodeURIComponent(ticketId)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }), "support ticket");
  },
  async replyToSupportTicket(ticketId, message) {
    return unwrapResource(await apiRequest(`/admin/support/tickets/${encodeURIComponent(ticketId)}/replies`, {
      method: "POST",
      body: JSON.stringify({ message }),
    }), "support reply");
  },
};
