import { useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useWorkspaceData } from "../context/useWorkspaceData.js";
import AppIcon from "../components/ui/AppIcon.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import PageIntro from "../components/ui/PageIntro.jsx";
import InvoiceRow from "../components/invoices/InvoiceRow.jsx";

const filters = ["All", "Pending", "Paid", "Overdue"];

export default function InvoicesPage() {
  const { basePath } = useOutletContext();
  const { invoices } = useWorkspaceData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const visibleInvoices = useMemo(() => invoices.filter((invoice) => {
    const matchesStatus = statusFilter === "All" || invoice.status === statusFilter;
    const itemDescriptions = invoice.items?.map((item) => item.description).join(" ") || "";
    const matchesSearch = `${invoice.id} ${invoice.customer} ${invoice.item} ${itemDescriptions}`.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  }), [invoices, search, statusFilter]);

  return (
    <>
      <PageIntro
        title="Invoices"
        copy={`${invoices.length} invoices in your workspace`}
        action={<Link className="app-button app-button--outline" to={`${basePath}/invoices/new`}><AppIcon name="plus" size={16} /> New invoice</Link>}
      />
      <div className="list-tools">
        <label className="search-field"><AppIcon name="search" size={17} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search invoices" aria-label="Search invoices" /></label>
        <div className="filter-tabs" role="group" aria-label="Filter invoices by status">
          {filters.map((filter) => <button type="button" key={filter} className={statusFilter === filter ? "is-selected" : ""} onClick={() => setStatusFilter(filter)}>{filter}</button>)}
        </div>
      </div>
      <div className="invoice-list">
        {visibleInvoices.length ? visibleInvoices.map((invoice) => (
          <InvoiceRow key={invoice.id} invoice={invoice} to={`${basePath}/invoices/${encodeURIComponent(invoice.id)}`} />
        )) : <EmptyState title="No invoices found" copy="Try a different search or status filter." />}
      </div>
    </>
  );
}
