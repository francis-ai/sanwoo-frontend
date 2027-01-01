import { apiRequest, unwrapResource } from "./client.js";

export const paymentsApi = {
  async invoice(token) {
    return unwrapResource(await apiRequest(`/public/invoices/${encodeURIComponent(token)}`), "invoice");
  },
  async checkout(token) {
    return unwrapResource(await apiRequest(`/public/invoices/${encodeURIComponent(token)}/checkout`, {
      method: "POST",
      body: JSON.stringify({}),
    }), "checkout");
  },
  async verify(reference, transactionId = "") {
    return unwrapResource(await apiRequest("/payments/verify", {
      method: "POST",
      body: JSON.stringify({ reference, transactionId }),
    }), "payment verification");
  },
  async receipt(reference) {
    return unwrapResource(await apiRequest(`/public/receipts/${encodeURIComponent(reference)}`), "payment receipt");
  },
  async trackVisit(details) {
    await apiRequest("/public/activity/visit", {
      method: "POST",
      body: JSON.stringify(details),
    });
  },
};
