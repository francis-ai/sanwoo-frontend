import { Navigate, Route, Routes } from "react-router-dom";
import WorkspaceLayout from "../components/layout/WorkspaceLayout.jsx";
import { WorkspaceDataProvider } from "../context/WorkspaceDataContext.jsx";
import { useAuth } from "../context/useAuth.js";
import AdminDashboardPage from "../pages/AdminDashboardPage.jsx";
import CreateInvoicePage from "../pages/CreateInvoicePage.jsx";
import CustomersPage from "../pages/CustomersPage.jsx";
import DashboardPage from "../pages/DashboardPage.jsx";
import InvoiceDetailPage from "../pages/InvoiceDetailPage.jsx";
import InvoicesPage from "../pages/InvoicesPage.jsx";
import LandingPage from "../pages/LandingPage.jsx";
import LoginPage from "../pages/LoginPage.jsx";
import { PayInvoicePage, PaymentReturnPage } from "../pages/PaymentPages.jsx";
import NotFoundPage from "../pages/NotFoundPage.jsx";
import NotificationsPage from "../pages/NotificationsPage.jsx";
import ProfilePage from "../pages/ProfilePage.jsx";
import ReceiptPage from "../pages/ReceiptPage.jsx";
import SignupPage from "../pages/SignupPage.jsx";
import SettingsPage from "../pages/SettingsPage.jsx";
import SupportPage from "../pages/SupportPage.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import { getRoleDashboardPath } from "../utils/roleRoutes.js";

function LocalWorkspace() {
  const { apiConfigured, user } = useAuth();
  if (apiConfigured) return <Navigate to={getRoleDashboardPath(user, true)} replace />;
  return <WorkspaceDataProvider mode="local"><WorkspaceLayout localData /></WorkspaceDataProvider>;
}

function AuthenticatedWorkspace() {
  return <WorkspaceDataProvider mode="api"><WorkspaceLayout /></WorkspaceDataProvider>;
}

const workspaceRoutes = (
  <>
    <Route path="dashboard" element={<DashboardPage />} />
    <Route path="invoices" element={<InvoicesPage />} />
    <Route path="invoices/new" element={<CreateInvoicePage />} />
    <Route path="invoices/:invoiceId" element={<InvoiceDetailPage />} />
    <Route path="customers" element={<CustomersPage />} />
    <Route path="profile" element={<ProfilePage />} />
    <Route path="settings" element={<SettingsPage />} />
    <Route path="notifications" element={<NotificationsPage />} />
    <Route path="support" element={<SupportPage />} />
  </>
);

const authenticatedRoutes = (
  <>
    <Route index element={<Navigate to="dashboard" replace />} />
    {workspaceRoutes}
  </>
);

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route element={<ProtectedRoute allowedRoles={["business_owner"]} allowDemo />}>
        <Route element={<LocalWorkspace />}>
          {workspaceRoutes}
        </Route>
      </Route>
      <Route path="/preview/*" element={<Navigate to="/dashboard" replace />} />
      <Route path="/app" element={<ProtectedRoute allowedRoles={["business_owner"]} />}>
        <Route element={<AuthenticatedWorkspace />}>
          {authenticatedRoutes}
        </Route>
      </Route>
      <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]} allowDemo />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/pay/:token" element={<PayInvoicePage />} />
      <Route path="/payment/return" element={<PaymentReturnPage />} />
      <Route path="/receipt/:invoiceId" element={<ReceiptPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
