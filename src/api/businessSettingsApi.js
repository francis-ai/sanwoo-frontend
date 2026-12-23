import { ApiError, apiRequest, unwrapResource } from "./client.js";

function validateSettings(settings) {
  const defaultDueDays = Number(settings.defaultDueDays);
  const paymentLinkExpiryHours = Number(settings.paymentLinkExpiryHours);
  if (
    typeof settings.brandColor !== "string"
    || !/^#[0-9a-f]{6}$/i.test(settings.brandColor)
    || !["NGN"].includes(settings.currency)
    || ![7, 14, 30].includes(defaultDueDays)
    || ![1, 2, 4, 24].includes(paymentLinkExpiryHours)
    || (settings.logoDataUrl !== null && typeof settings.logoDataUrl !== "string")
  ) {
    throw new ApiError("Business settings response contains invalid values.");
  }
  return { ...settings, defaultDueDays, paymentLinkExpiryHours };
}

export const businessSettingsApi = {
  async get() {
    return validateSettings(unwrapResource(await apiRequest("/business/settings"), "business settings"));
  },
  async update(settings) {
    const result = await apiRequest("/business/settings", {
      method: "PATCH",
      body: JSON.stringify(settings),
    });
    return validateSettings(unwrapResource(result, "business settings"));
  },
};
