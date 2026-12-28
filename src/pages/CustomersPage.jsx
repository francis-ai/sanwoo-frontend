import { useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useWorkspaceData } from "../context/useWorkspaceData.js";
import AddCustomerDialog from "../components/customers/AddCustomerDialog.jsx";
import AppIcon from "../components/ui/AppIcon.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import PageIntro from "../components/ui/PageIntro.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";
import { formatNaira } from "../utils/formatCurrency.js";

export default function CustomersPage() {
  const { basePath, localData } = useOutletContext();
  const { customers, createCustomer, invoices } = useWorkspaceData();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showDialog, setShowDialog] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const visibleCustomers = useMemo(() => {
    const candidates = filter === "Recent" ? customers.slice(0, 3) : customers;
    return candidates.filter((customer) => {
      const matchesOwing = filter !== "Owing" || Number(customer.owing) > 0;
      return matchesOwing && `${customer.name} ${customer.email}`.toLowerCase().includes(search.toLowerCase());
    });
  }, [customers, filter, search]);
  const customerInvoices = selectedCustomer
    ? invoices.filter((invoice) => invoice.email.toLowerCase() === selectedCustomer.email.toLowerCase())
    : [];

  async function addCustomer(customer) {
    if (customers.some((item) => item.email.toLowerCase() === customer.email.toLowerCase())) {
      throw new Error("A customer with this email already exists.");
    }
    return createCustomer(customer);
  }

  return (
    <>
      <PageIntro title="Customers" copy={`${customers.length} customers`} action={<button type="button" className="app-button app-button--outline" onClick={() => setShowDialog(true)}><AppIcon name="plus" size={16} /> Add customer</button>} />
      <div className="list-tools">
        <label className="search-field"><AppIcon name="search" size={17} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search customers" aria-label="Search customers" /></label>
        <div className="filter-tabs" role="group" aria-label="Filter customers">
          {["All", "Recent", "Owing"].map((item) => <button type="button" className={filter === item ? "is-selected" : ""} onClick={() => setFilter(item)} key={item}>{item}</button>)}
        </div>
      </div>
      <div className="customer-list">
        {visibleCustomers.length ? visibleCustomers.map((customer) => (
          <button type="button" className="customer-row" key={customer.email} onClick={() => setSelectedCustomer(customer)} aria-label={`View ${customer.name} and their invoices`}>
            <span className="customer-avatar">{customer.initials || customer.name.slice(0, 2).toUpperCase()}</span>
            <span className="customer-info"><strong>{customer.name}</strong><small>{customer.email}</small></span>
            <span className={customer.owing ? "customer-owing" : "customer-paid"}>{customer.owing ? `${formatNaira(customer.owing)} owing` : "Paid this month"}</span>
            <span className="invoice-row__chevron" aria-hidden="true">›</span>
          </button>
        )) : <EmptyState title="No customers found" copy="Try a different search or filter." />}
      </div>
      {showDialog && <AddCustomerDialog onSubmit={addCustomer} onClose={() => setShowDialog(false)} />}
      {selectedCustomer && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedCustomer(null); }}>
          <section className="customer-modal customer-detail-modal" role="dialog" aria-modal="true" aria-labelledby="customer-detail-title">
            <button type="button" className="modal-close" onClick={() => setSelectedCustomer(null)} aria-label="Close customer details">×</button>
            <p className="app-eyebrow">Customer account</p>
            <h2 id="customer-detail-title">{selectedCustomer.name}</h2>
            <p className="page-intro__copy">{selectedCustomer.email}</p>
            <div className="customer-invoice-heading"><strong>Invoices</strong><span>{customerInvoices.length} total</span></div>
            {customerInvoices.length ? (
              <div className="customer-invoice-list">
                {customerInvoices.map((invoice) => (
                  <Link className="customer-invoice-row" key={invoice.id} to={`${basePath}/invoices/${encodeURIComponent(invoice.id)}`} onClick={() => setSelectedCustomer(null)}>
                    <span><strong>{invoice.id}</strong><small>{invoice.item} · {invoice.date}</small></span>
                    <span className="customer-invoice-row__status"><strong>{formatNaira(invoice.amount)}</strong><StatusBadge status={invoice.status} /></span>
                  </Link>
                ))}
              </div>
            ) : <p className="invoice-payment-empty">No invoices are linked to this customer yet.</p>}
          </section>
        </div>
      )}
      {localData && <p className="demo-note customer-demo-note">Changes are stored only in this browser session.</p>}
    </>
  );
}
