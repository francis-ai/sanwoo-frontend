import { apiRequest, unwrapList, unwrapResource } from "./client.js";

export const supportApi = {
  async list() {
    return unwrapList(await apiRequest("/support/tickets"), "support tickets");
  },
  async create(ticket) {
    return unwrapResource(await apiRequest("/support/tickets", {
      method: "POST",
      body: JSON.stringify(ticket),
    }), "support request");
  },
  async reply(ticketId, message) {
    return unwrapResource(await apiRequest(`/support/tickets/${encodeURIComponent(ticketId)}/replies`, {
      method: "POST",
      body: JSON.stringify({ message }),
    }), "support reply");
  },
};
