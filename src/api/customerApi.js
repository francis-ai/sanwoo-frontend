import { ApiError, apiRequest, unwrapList, unwrapResource } from "./client.js";

function validateCustomer(customer) {
  if (typeof customer.name !== "string" || !customer.name.trim()
    || typeof customer.email !== "string" || !customer.email.trim()
    || !Number.isFinite(Number(customer.owing))) {
    throw new ApiError("A customer response is missing required fields.");
  }
  return { ...customer, owing: Number(customer.owing) };
}

export const customerApi = {
  async list() {
    return unwrapList(await apiRequest("/customers"), "customers").map(validateCustomer);
  },
  async create(customer) {
    const result = await apiRequest("/customers", {
      method: "POST",
      body: JSON.stringify(customer),
    });
    return validateCustomer(unwrapResource(result, "customer"));
  },
};
