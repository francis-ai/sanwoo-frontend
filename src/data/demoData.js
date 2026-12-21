export const demoInvoices = [
  { id: "INV-1048", customer: "Amaka Beauty Studio", email: "hello@amakabeauty.ng", item: "Event makeup package", amount: 150000, status: "Pending", date: "18 Jun", due: "25 Jun 2024", paymentLink: "https://sanwoo.ng/invoice/INV-1048" },
  { id: "INV-1047", customer: "Kola Repairs", email: "kola@repairs.ng", item: "Generator servicing", amount: 85000, status: "Paid", date: "17 Jun", due: "24 Jun 2024", paymentLink: "https://sanwoo.ng/invoice/INV-1047" },
  { id: "INV-1046", customer: "Ajoke Events", email: "ajoke@events.ng", item: "Event coordination", amount: 350000, status: "Overdue", date: "16 Jun", due: "18 Jun 2024", paymentLink: "https://sanwoo.ng/invoice/INV-1046" },
  { id: "INV-1045", customer: "Mira Beauty", email: "mira@beauty.ng", item: "Bridal makeup", amount: 42500, status: "Paid", date: "14 Jun", due: "21 Jun 2024", paymentLink: "https://sanwoo.ng/invoice/INV-1045" },
];

export const demoCustomers = [
  { initials: "AB", name: "Amaka Beauty Studio", email: "hello@amakabeauty.ng", owing: 120000, activity: "18 Jun" },
  { initials: "KR", name: "Kola Repairs", email: "+234 806 221 4490", owing: 0, activity: "17 Jun" },
  { initials: "AE", name: "Ajoke Events", email: "ajoke@events.ng", owing: 350000, activity: "16 Jun" },
  { initials: "MB", name: "Mira Beauty", email: "mira@beauty.ng", owing: 0, activity: "14 Jun" },
];

export const demoSummary = {
  availableBalance: 1284500,
  pendingSettlement: 350000,
  collected: 486000,
  paidInvoiceCount: 24,
  customerCount: 18,
  monthlyChange: 12,
};
