import { ApiError, apiRequest, unwrapList, unwrapResource } from "./client.js";

function validateInvoice(invoice) {
  const requiredText = ["id", "customer", "email", "item", "status"];
  if (requiredText.some((field) => typeof invoice[field] !== "string" || !invoice[field].trim()) || !Number.isFinite(Number(invoice.amount))) {
    throw new ApiError("An invoice response is missing required fields.");
  }
  if (!["Pending", "Paid", "Overdue"].includes(invoice.status)) {
    throw new ApiError(`Unsupported invoice status: ${invoice.status}.`);
  }
  if (invoice.items !== undefined && !Array.isArray(invoice.items)) {
    throw new ApiError("Invoice items must be a list.");
  }
  if (invoice.note !== undefined && typeof invoice.note !== "string") {
    throw new ApiError("An invoice note must be text.");
  }
  if (invoice.payments !== undefined && !Array.isArray(invoice.payments)) {
    throw new ApiError("Invoice payments must be a list.");
  }
  const items = invoice.items?.map((item) => {
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);
    const total = Number(item.total ?? quantity * unitPrice);
    if (typeof item.description !== "string" || !item.description.trim() || !Number.isFinite(quantity) || quantity < 1 || !Number.isFinite(unitPrice) || unitPrice < 0 || !Number.isFinite(total)) {
      throw new ApiError("An invoice item response is missing required fields.");
    }
    return { ...item, quantity, unitPrice, total };
  });
  return {
    ...invoice,
    amount: Number(invoice.amount),
    ...(items ? { items } : {}),
    ...(invoice.note === undefined ? {} : { note: invoice.note }),
    ...(invoice.payments === undefined ? {} : { payments: invoice.payments }),
  };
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
  async sendEmail(invoiceId) {
    return unwrapResource(await apiRequest(`/invoices/${encodeURIComponent(invoiceId)}/send-email`, {
      method: "POST",
      body: JSON.stringify({}),
    }), "invoice email");
  },
};
