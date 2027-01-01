import { apiRequest, unwrapList } from "./client.js";

export const notificationsApi = {
  async list() {
    return unwrapList(await apiRequest("/notifications"), "notifications");
  },
};
