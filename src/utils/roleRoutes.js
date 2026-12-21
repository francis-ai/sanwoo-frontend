export function getRoleDashboardPath(user, apiConfigured) {
  if (user?.role === "admin") return "/admin/dashboard";
  if (user?.role === "business_owner") return apiConfigured ? "/app/dashboard" : "/dashboard";
  return "/";
}
