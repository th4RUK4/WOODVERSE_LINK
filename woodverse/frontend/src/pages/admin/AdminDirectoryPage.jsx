import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Search,
  WalletCards,
} from "lucide-react";

export function AdminDirectoryPage({ section, config, onStatus, onMessage, onCreate, globalQuery = "" }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createForm, setCreateForm] = useState({ fullName: "", email: "", businessName: "", password: "" });
  const Icon = config.icon;
  const statuses = section === "Customers" ? ["Active", "Watch", "Suspended"] : ["Verified", "Pending", "Review", "Suspended"];
  const filteredItems = config.items.filter((item) => {
    const searchableText = `${item.id} ${item.name} ${item.email} ${item.location} ${item.status}`.toLowerCase();
    const matchesQuery = !query || searchableText.includes(query.toLowerCase());
    const matchesGlobalQuery = !globalQuery || searchableText.includes(globalQuery.trim().toLowerCase());
    const matchesStatus = statusFilter === "All" || item.status === statusFilter;
    return matchesQuery && matchesGlobalQuery && matchesStatus;
  });
  const activeCount = config.items.filter((item) => ["Active", "Verified"].includes(item.status)).length;
  const reviewCount = config.items.filter((item) => ["Watch", "Review", "Pending"].includes(item.status)).length;
  const totalValue = config.items.reduce((sum, item) => sum + parseDirectoryValue(item.value), 0);

  return (
    <section className="grid gap-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-end">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0F172A]">{section}</h2>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-[#475569]">
            Manage {section.toLowerCase()} records, account state, admin messages, and operational value.
          </p>
        </div>
        <button onClick={() => { if (section === "Vendors") { setCreateError(""); setCreateOpen(true); } else onCreate(section); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] px-4 text-sm font-extrabold text-white transition-colors hover:bg-[#172554]">
          <Plus className="h-4 w-4" />
          Create {section.slice(0, -1)}
        </button>
      </div>

      <section className="grid gap-4 md:grid-cols-4">
        <DirectoryStat icon={Icon} label={`Total ${section}`} value={String(config.items.length)} />
        <DirectoryStat icon={CheckCircle2} label="Active / Verified" value={String(activeCount)} />
        <DirectoryStat icon={AlertTriangle} label="Needs Review" value={String(reviewCount)} warning />
        <DirectoryStat icon={WalletCards} label="Total Value" value={`LKR ${totalValue.toLocaleString("en-US")}`} />
      </section>

      <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
        <div className="grid gap-3 border-b border-[#E2E8F0] px-5 py-5 lg:grid-cols-[minmax(0,1fr)_220px] lg:items-center">
          <label className="flex min-h-11 items-center rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] px-3 text-[#475569]">
            <Search className="h-4 w-4 shrink-0" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} className="min-w-0 flex-1 bg-transparent px-3 text-sm font-semibold text-[#0F172A] outline-none placeholder:text-[#475569]" placeholder={`Search ${section.toLowerCase()}...`} />
          </label>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="min-h-11 rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm font-bold text-[#1E293B] outline-none hover:bg-[#F1F5F9]">
            <option>All</option>
            {statuses.map((status) => <option key={status}>{status}</option>)}
          </select>
        </div>

        <div className="hidden overflow-x-auto overscroll-x-contain md:block">
          <p className="px-4 py-2 text-xs font-semibold text-[#475569] lg:hidden">Swipe horizontally to see all columns and actions.</p>
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-[#F1F5F9] text-xs font-extrabold uppercase text-[#475569]">
              <tr><th className="px-5 py-4">Name</th><th className="px-4 py-4">Location</th><th className="px-4 py-4">Orders</th><th className="px-4 py-4">Value</th><th className="px-4 py-4">Status</th><th className="px-5 py-4">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredItems.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-4">
                    <span className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-[#EFF6FF] font-extrabold text-[#1E3A8A]">{getDirectoryInitials(item.name)}</span>
                      <span>
                        <strong className="block text-[#0F172A]">{item.name}</strong>
                        <span className="text-xs font-semibold text-[#475569]">{item.id} - {item.email}</span>
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-4 font-semibold text-[#475569]">{item.location}</td>
                  <td className="px-4 py-4 font-extrabold text-[#0F172A]">{item.orders}</td>
                  <td className="px-4 py-4 font-extrabold text-[#0F172A]">{item.value}</td>
                  <td className="px-4 py-4"><ApprovalStatusBadge status={item.status} /></td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      {statuses.map((status) => (
                        <button key={status} onClick={() => onStatus(section, item, status)} disabled={item.status === status} className="min-h-9 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-extrabold text-[#1E293B] transition-colors hover:bg-[#F1F5F9] disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#475569]">
                          {status}
                        </button>
                      ))}
                      <button onClick={() => onMessage(section, item)} className="min-h-9 rounded-lg bg-[#1E3A8A] px-3 text-xs font-extrabold text-white transition-colors hover:bg-[#172554]">Message</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredItems.length === 0 && <p className="p-3 text-sm font-semibold text-[#475569]">No {section.toLowerCase()} match this filter.</p>}
        </div>
        <div className="grid gap-3 p-3 md:hidden">
          {filteredItems.map((item) => (
            <article key={item.id} className="grid gap-4 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#EFF6FF] font-extrabold text-[#1E3A8A]">{getDirectoryInitials(item.name)}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-base font-extrabold text-[#0F172A]">{item.name}</h3>
                  <p className="break-all text-xs font-semibold text-[#475569]">{item.email}</p>
                  <p className="mt-1 break-all text-[11px] text-[#64748B]">ID: {item.id}</p>
                </div>
                <ApprovalStatusBadge status={item.status} />
              </div>
              <dl className="grid grid-cols-2 gap-3 rounded-lg bg-[#F8FAFC] p-3 text-sm">
                <div><dt className="text-xs font-semibold text-[#475569]">Location</dt><dd className="mt-0.5 font-bold text-[#0F172A]">{item.location}</dd></div>
                <div><dt className="text-xs font-semibold text-[#475569]">Orders</dt><dd className="mt-0.5 font-bold text-[#0F172A]">{item.orders}</dd></div>
                <div className="col-span-2"><dt className="text-xs font-semibold text-[#475569]">Total value</dt><dd className="mt-0.5 font-bold text-[#0F172A]">{item.value}</dd></div>
              </dl>
              <div className="grid grid-cols-2 gap-2">
                {statuses.map((status) => (
                  <button key={status} onClick={() => onStatus(section, item, status)} disabled={item.status === status} className="min-h-11 rounded-lg border border-[#CBD5E1] bg-white px-2 text-xs font-extrabold text-[#1E293B] hover:bg-[#F1F5F9] disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#475569]">{status}</button>
                ))}
                <button onClick={() => onMessage(section, item)} className="col-span-2 min-h-11 rounded-lg bg-[#1E3A8A] px-3 text-sm font-extrabold text-white hover:bg-[#172554]">Message</button>
              </div>
            </article>
          ))}
          {filteredItems.length === 0 && <p className="p-3 text-sm font-semibold text-[#475569]">No {section.toLowerCase()} match this filter.</p>}
        </div>
      </section>
      {createOpen && section === "Vendors" && (
        <div className="fixed inset-0 z-40 grid place-items-center overflow-y-auto bg-black/40 px-4 py-4">
          <form className="grid max-h-[calc(100dvh-2rem)] w-full max-w-lg gap-4 overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xl" onSubmit={async (event) => {
            event.preventDefault();
            setCreating(true);
            setCreateError("");
            try {
              await onCreate(section, createForm);
              setCreateForm({ fullName: "", email: "", businessName: "", password: "" });
              setCreateOpen(false);
            } catch (error) {
              setCreateError(error.message || "Could not create vendor account.");
            } finally {
              setCreating(false);
            }
          }}>
            <div>
              <h3 className="text-xl font-extrabold text-[#0F172A]">Create vendor account</h3>
              <p className="mt-1 text-sm text-[#475569]">The new account needs admin verification before it can sign in.</p>
            </div>
            {[
              ["fullName", "Account holder name", "text"],
              ["email", "Email address", "email"],
              ["businessName", "Business name", "text"],
              ["password", "Temporary password (8+ characters)", "password"],
            ].map(([name, label, type]) => (
              <label key={name} className="grid gap-1.5 text-sm font-semibold text-[#1E293B]">{label}
                <input required minLength={name === "password" ? 8 : undefined} type={type} value={createForm[name]} onChange={(event) => setCreateForm((form) => ({ ...form, [name]: event.target.value }))} className="min-h-11 rounded-lg border border-[#CBD5E1] bg-white px-3 text-[#0F172A] outline-none focus:border-[#1E3A8A]" />
              </label>
            ))}
            {createError && <p role="alert" className="text-sm font-semibold text-red-700">{createError}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" disabled={creating} onClick={() => setCreateOpen(false)} className="min-h-10 rounded-lg border border-[#CBD5E1] px-4 text-sm font-bold text-[#1E293B] hover:bg-[#F1F5F9]">Cancel</button>
              <button disabled={creating} className="min-h-10 rounded-lg bg-[#1E3A8A] px-4 text-sm font-bold text-white hover:bg-[#172554] disabled:opacity-60">{creating ? "Creating…" : "Create vendor"}</button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

export function DirectoryStat({ icon: Icon, label, value, warning = false }) {
  return (
    <article className="rounded-xl border border-[#E2E8F0] bg-white p-3 shadow-sm">
      <span className={`grid h-9 w-9 place-items-center rounded-full ${warning ? "bg-[#FEF3C7] text-[#B45309]" : label === "Active / Verified" ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#EFF6FF] text-[#1E3A8A]"}`}>
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 text-sm font-semibold text-[#475569]">{label}</p>
      <strong className="mt-1 block text-2xl text-[#0F172A]">{value}</strong>
    </article>
  );
}

export function getDirectoryInitials(name) {
  return name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

export function parseDirectoryValue(value) {
  const text = String(value).toUpperCase();
  const amount = Number.parseFloat(text.replace(/[^0-9.]/g, "")) || 0;
  if (text.includes("M")) return amount * 1000000;
  if (text.includes("K")) return amount * 1000;
  return amount;
}

export function ApprovalStatusBadge({ status }) {
  const approved = ["Approved", "Verified", "Active"].includes(status);
  const review = ["Review", "Review Requested", "Pending", "Watch"].includes(status);
  const suspended = status === "Suspended";
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold uppercase ${approved ? "bg-[#DCFCE7] text-[#15803D]" : review ? "bg-[#FEF3C7] text-[#B45309]" : suspended ? "bg-[#FEE2E2] text-[#B91C1C]" : "bg-[#F1F5F9] text-[#475569]"}`}>
      {status}
    </span>
  );
}

