import { apiRequest, unwrapList, unwrapResource } from "./client.js";

export const adminApi = {
  async summary() {
    return unwrapResource(await apiRequest("/admin/summary"), "admin summary");
  },
  async businesses() {
    return unwrapList(await apiRequest("/admin/businesses"), "businesses");
  },
  async businessDetails(businessId) {
    return unwrapResource(await apiRequest(`/admin/businesses/${encodeURIComponent(businessId)}`), "business details");
  },
  async updateBusiness(businessId, changes) {
    return unwrapResource(await apiRequest(`/admin/businesses/${encodeURIComponent(businessId)}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    }), "business details");
  },
  async setBusinessVerification(businessId, verified) {
    return unwrapResource(await apiRequest(`/admin/businesses/${encodeURIComponent(businessId)}/verification`, {
      method: "PATCH",
      body: JSON.stringify({ verified }),
    }), "business verification");
  },
  async setBusinessStatus(businessId, status) {
    return unwrapResource(await apiRequest(`/admin/businesses/${encodeURIComponent(businessId)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }), "business account status");
  },
  async paymentSettings() {
    return unwrapResource(await apiRequest("/admin/payment-settings"), "payment settings");
  },
  async emailStatus() {
    return unwrapResource(await apiRequest("/admin/email-status"), "email delivery status");
  },
  async testEmail() {
    return unwrapResource(await apiRequest("/admin/email-test", {
      method: "POST",
      body: JSON.stringify({}),
    }), "email test");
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
