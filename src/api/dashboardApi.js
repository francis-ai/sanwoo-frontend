import { ApiError, apiRequest, unwrapResource } from "./client.js";

export const dashboardApi = {
  async summary() {
    const summary = unwrapResource(await apiRequest("/dashboard/summary"), "dashboard summary");
    const fields = ["availableBalance", "pendingSettlement", "collected", "paidInvoiceCount", "customerCount", "monthlyChange"];
    if (fields.some((field) => !Number.isFinite(Number(summary[field])))) {
      throw new ApiError("The dashboard summary is missing a required numeric field.");
    }
    return summary;
  },
};
