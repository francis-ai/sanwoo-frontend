import { ApiError, apiRequest, unwrapList, unwrapResource } from "./client.js";

function validateInvoice(invoice) {
  const requiredText = ["id", "customer", "email", "item", "status"];
  if (requiredText.some((field) => typeof invoice[field] !== "string" || !invoice[field].trim()) || !Number.isFinite(Number(invoice.amount))) {
    throw new ApiError("An invoice response is missing required fields.");
  }
  if (!["Pending", "Paid", "Overdue"].includes(invoice.status)) {
    throw new ApiError(`Unsupported invoice status: ${invoice.status}.`);
  }
  return { ...invoice, amount: Number(invoice.amount) };
}

export const invoiceApi = {
  async list() {
    return unwrapList(await apiRequest("/invoices"), "invoices").map(validateInvoice);
  },
  async create(invoice) {
    const result = await apiRequest("/invoices", {
      method: "POST",
      body: JSON.stringify(invoice),
    });
    return validateInvoice(unwrapResource(result, "invoice"));
  },
};
