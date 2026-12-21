import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useWorkspaceData } from "../context/useWorkspaceData.js";
import AddCustomerDialog from "../components/customers/AddCustomerDialog.jsx";
import AppIcon from "../components/ui/AppIcon.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import PageIntro from "../components/ui/PageIntro.jsx";
import { formatNaira } from "../utils/formatCurrency.js";

export default function CustomersPage() {
  const { localData } = useOutletContext();
  const { customers, createCustomer } = useWorkspaceData();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showDialog, setShowDialog] = useState(false);
  const visibleCustomers = useMemo(() => {
    const candidates = filter === "Recent" ? customers.slice(0, 3) : customers;
    return candidates.filter((customer) => {
      const matchesOwing = filter !== "Owing" || Number(customer.owing) > 0;
      return matchesOwing && `${customer.name} ${customer.email}`.toLowerCase().includes(search.toLowerCase());
    });
  }, [customers, filter, search]);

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
          <article className="customer-row" key={customer.email}>
            <span className="customer-avatar">{customer.initials || customer.name.slice(0, 2).toUpperCase()}</span>
            <span className="customer-info"><strong>{customer.name}</strong><small>{customer.email}</small></span>
            <span className={customer.owing ? "customer-owing" : "customer-paid"}>{customer.owing ? `${formatNaira(customer.owing)} owing` : "Paid this month"}</span>
            <span className="invoice-row__chevron" aria-hidden="true">›</span>
          </article>
        )) : <EmptyState title="No customers found" copy="Try a different search or filter." />}
      </div>
      {showDialog && <AddCustomerDialog onSubmit={addCustomer} onClose={() => setShowDialog(false)} />}
      {localData && <p className="demo-note customer-demo-note">Changes are stored only in this browser session.</p>}
    </>
  );
}
