import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { customerApi } from "../api/customerApi.js";
import { dashboardApi } from "../api/dashboardApi.js";
import { invoiceApi } from "../api/invoiceApi.js";
import { businessSettingsApi } from "../api/businessSettingsApi.js";
import { demoCustomers, demoInvoices, demoSummary } from "../data/demoData.js";
import { WorkspaceDataContext } from "./workspaceDataContext.js";

const defaultBusinessSettings = {
  logoDataUrl: null,
  brandColor: "#123C35",
  currency: "NGN",
  defaultDueDays: 7,
  paymentLinkExpiryHours: 2,
};

function initialsFor(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

export function WorkspaceDataProvider({ mode, children }) {
  const [invoices, setInvoices] = useState(mode === "local" ? demoInvoices : []);
  const [customers, setCustomers] = useState(mode === "local" ? demoCustomers : []);
  const [summary, setSummary] = useState(mode === "local" ? demoSummary : null);
  const [businessSettings, setBusinessSettings] = useState(defaultBusinessSettings);
  const [loading, setLoading] = useState(mode === "api");
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const messageTimeout = useRef(null);

  useEffect(() => {
    if (mode === "local") return undefined;
    let active = true;

    Promise.all([invoiceApi.list(), customerApi.list(), dashboardApi.summary(), businessSettingsApi.get()])
      .then(([nextInvoices, nextCustomers, nextSummary, nextSettings]) => {
        if (!active) return;
        setInvoices(nextInvoices);
        setCustomers(nextCustomers);
        setSummary(nextSummary);
        setBusinessSettings(nextSettings);
      })
      .catch((requestError) => {
        if (active) setError(requestError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [mode, reloadCount]);

  useEffect(() => () => window.clearTimeout(messageTimeout.current), []);

  const notify = useCallback((nextMessage) => {
    window.clearTimeout(messageTimeout.current);
    setMessage(nextMessage);
    messageTimeout.current = window.setTimeout(() => setMessage(""), 3200);
  }, []);

  const createInvoice = useCallback(async (payload) => {
    if (mode === "local") {
      const invoice = {
        ...payload,
        id: `INV-${1049 + invoices.length - demoInvoices.length}`,
        status: "Pending",
        date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
        createdAt: new Date().toISOString(),
        payments: [],
        paymentLink: `https://sanwoo.ng/invoice/INV-${1049 + invoices.length - demoInvoices.length}`,
      };
      setInvoices((current) => [invoice, ...current]);
      setCustomers((current) => {
        const existing = current.find((customer) => customer.email.toLowerCase() === invoice.email.toLowerCase());
        if (existing) return current.map((customer) => customer === existing ? { ...customer, owing: customer.owing + invoice.amount } : customer);
        return [{ initials: initialsFor(invoice.customer), name: invoice.customer, email: invoice.email, owing: invoice.amount, activity: "Today" }, ...current];
      });
      notify("Invoice added.");
      return invoice;
    }

    const invoice = await invoiceApi.create(payload);
    setInvoices((current) => [invoice, ...current]);
    notify("Invoice created.");
    return invoice;
  }, [invoices.length, mode, notify]);

  const updateBusinessSettings = useCallback(async (settings) => {
    const updatedSettings = mode === "local"
      ? settings
      : await businessSettingsApi.update(settings);
    setBusinessSettings(updatedSettings);
    notify("Business settings saved.");
    return updatedSettings;
  }, [mode, notify]);

  const createCustomer = useCallback(async (payload) => {
    if (mode === "local") {
      const customer = { ...payload, initials: initialsFor(payload.name), owing: 0, activity: "Today" };
      setCustomers((current) => [customer, ...current]);
      notify("Customer added.");
      return customer;
    }

    const customer = await customerApi.create(payload);
    setCustomers((current) => [customer, ...current]);
    notify("Customer added.");
    return customer;
  }, [mode, notify]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadCount((count) => count + 1);
  }, []);

  const value = useMemo(() => ({
    mode,
    invoices,
    customers,
    summary,
    businessSettings,
    loading,
    error,
    message,
    notify,
    createInvoice,
    createCustomer,
    updateBusinessSettings,
    refresh,
  }), [mode, invoices, customers, summary, businessSettings, loading, error, message, notify, createInvoice, createCustomer, updateBusinessSettings, refresh]);

  return <WorkspaceDataContext.Provider value={value}>{children}</WorkspaceDataContext.Provider>;
}
