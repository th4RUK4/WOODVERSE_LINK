import { useState } from "react";
import { Send } from "lucide-react";
import { ModalShell } from "./shared";

export function StatCard({ stat }) {
  return (
    <article className={`grid min-h-[116px] content-between rounded-xl border border-line/30 bg-paper p-3 shadow-sm ${stat.danger ? "border-red-400/30 bg-red-50 dark:bg-red-950/20 text-red-600" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${stat.tone}`}><stat.icon className="h-5 w-5" /></span>
        {stat.helper && <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${stat.danger ? "bg-red-500 text-white" : "bg-brand-400/10 text-brand-400 dark:bg-brand-400/20 dark:text-brand-300"}`}>{stat.helper}</span>}
      </div>
      <div>
        <h2 className="text-xs font-medium text-muted">{stat.label}</h2>
        <p className="mt-1 text-2xl font-medium tabular-nums text-ink dark:text-brand-50">{stat.value}</p>
      </div>
    </article>
  );
}

export function RecentOrders({ orders, onViewAll }) {
  return (
    <article className="overflow-hidden rounded-xl border border-line/30 bg-paper shadow-sm xl:col-span-8 dark:bg-slate-900/50 dark:border-line/20">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/30 px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-xl font-bold text-ink dark:text-brand-50">Recent Orders</h2>
          <p className="mt-1 text-sm text-muted">Latest customer order activity.</p>
        </div>
        <button onClick={onViewAll} className="rounded-md bg-brand-400/10 px-3 py-2 text-sm font-medium text-brand-400 hover:bg-brand-400/20 transition-colors dark:bg-brand-400/20 dark:text-brand-300 dark:hover:bg-brand-400/30">View All Orders</button>
      </div>
      <div className="grid grid-cols-[1fr_1.6fr_1fr_1.2fr_1.2fr] bg-line/50 px-6 py-4 text-xs font-medium uppercase tracking-wide text-muted max-lg:hidden">
        <span>Order ID</span><span>Customer</span><span>Date</span><span>Amount</span><span>Status</span>
      </div>
      <div className="divide-y divide-line/30">
        {orders.slice(0, 3).map((order) => (
          <article key={order.id} className="grid grid-cols-[1fr_1.6fr_1fr_1.2fr_1.2fr] items-center gap-4 px-5 py-3 text-sm max-lg:grid-cols-1 sm:px-6">
            <strong className="text-base text-ink dark:text-brand-50">{order.id}</strong>
            <span className="grid grid-cols-[32px_minmax(0,1fr)] items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-400 text-xs font-bold text-slate-900">{order.initials}</span>
              <span className="min-w-0 font-medium">{order.customer}</span>
            </span>
            <span className="text-muted">{order.date}</span>
            <strong>{order.amount}</strong>
            <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-medium uppercase ${order.tone}`}>{order.status}</span>
          </article>
        ))}
      </div>
    </article>
  );
}

export function SystemAlerts({ alerts, onClear, onManageAll }) {
  return (
    <article className="rounded-xl border border-line/30 bg-paper p-3 shadow-sm sm:p-4 xl:col-span-4 dark:bg-slate-900/50 dark:border-line/20">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-ink dark:text-brand-50">System Alerts</h2>
          <p className="mt-1 text-sm text-muted">Operational items requiring action.</p>
        </div>
        <span className="text-xs font-medium text-red-500">Live</span>
      </div>

      <div className="grid gap-3">
        {alerts.length === 0 && (
          <div className="rounded-lg border border-line/30 bg-paper px-4 py-5 text-sm font-medium text-muted dark:bg-slate-900/50 dark:border-line/20">
            No active alerts.
          </div>
        )}
        {alerts.map((alert) => {
          const Icon = alert.icon;
          return (
            <article key={alert.id} className={`rounded-lg border-l-4 p-4 ${alert.tone}`}>
              <div className="grid grid-cols-[24px_minmax(0,1fr)] gap-3">
                <Icon className="h-5 w-5 text-red-500" />
                <div>
                  <strong className="block text-sm leading-tight text-ink dark:text-brand-50">{alert.title}</strong>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{alert.detail}</p>
                  <button onClick={() => onClear(alert.id)} className="mt-3 text-xs font-medium text-muted hover:text-brand-400 transition-colors">{alert.time}</button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <button onClick={onManageAll} className="mt-3 min-h-9 w-full rounded-md border border-line bg-paper text-sm font-medium text-muted hover:bg-line/50 transition-colors dark:bg-slate-900/50 dark:border-line/20 dark:text-brand-300">Manage All Alerts</button>
    </article>
  );
}

export function WorkOrderQueue({ workOrders }) {
  return (
    <section className="rounded-xl border border-line/30 bg-paper p-3 shadow-sm sm:p-4 dark:bg-slate-900/50 dark:border-line/20">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-ink dark:text-brand-50">Created Work Orders</h2>
          <p className="mt-1 text-sm text-muted">New production tasks created from the vendor dashboard.</p>
        </div>
        <span className="text-xs font-medium text-brand-400">{workOrders.length} Active</span>
      </div>
      <div className="grid gap-3">
        {workOrders.map((workOrder) => (
          <article key={workOrder.id} className="grid gap-3 rounded-lg border border-line/30 bg-paper p-4 md:grid-cols-[1fr_1fr_1fr_auto] md:items-center dark:bg-slate-900/50 dark:border-line/20">
            <div>
              <strong className="block text-ink dark:text-brand-50">{workOrder.id}</strong>
              <span className="text-sm text-muted">{workOrder.product}</span>
            </div>
            <div className="text-sm">
              <span className="block font-medium text-ink dark:text-brand-50">{workOrder.stage}</span>
              <span className="text-muted">Stage</span>
            </div>
            <div className="text-sm">
              <span className="block font-medium text-ink dark:text-brand-50">{workOrder.quantity} units</span>
              <span className="text-muted">Due {workOrder.dueDate}</span>
            </div>
            <span className="w-fit rounded-full bg-amber-100 px-3 py-2 text-xs font-medium uppercase text-amber-700 dark:bg-amber-950/40 dark:text-amber-200">{workOrder.priority}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

export function AlertManagerModal({ alerts, resolvedAlerts, onClose, onResolve, onResolveAll, onRestore }) {
  const [tab, setTab] = useState("active");
  const visibleAlerts = tab === "active" ? alerts : resolvedAlerts;

  return (
    <ModalShell title="Manage System Alerts" subtitle="Review active alerts, mark them managed, or restore resolved items." onClose={onClose} size="large">
      <div className="grid max-h-[calc(90vh-86px)] gap-3 overflow-y-auto px-5 py-5 sm:px-6">
        <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setTab("active")} className={`min-h-9 rounded-md px-4 text-sm font-medium ${tab === "active" ? "bg-brand-400 text-slate-900" : "bg-line/50 text-muted dark:bg-line/30 dark:text-brand-300"}`}>
              Active Alerts ({alerts.length})
            </button>
            <button onClick={() => setTab("resolved")} className={`min-h-9 rounded-md px-4 text-sm font-medium ${tab === "resolved" ? "bg-brand-400 text-slate-900" : "bg-line/50 text-muted dark:bg-line/30 dark:text-brand-300"}`}>
              Managed Alerts ({resolvedAlerts.length})
            </button>
          </div>
          <button onClick={onResolveAll} disabled={alerts.length === 0} className="min-h-9 rounded-md bg-red-500 px-4 text-sm font-medium text-white hover:bg-red-600 transition-colors disabled:cursor-not-allowed disabled:bg-line disabled:text-muted">
            Mark All Managed
          </button>
        </div>

        <div className="grid gap-3">
          {visibleAlerts.length === 0 && (
            <div className="rounded-lg border border-line/30 bg-paper px-4 py-8 text-center text-sm font-medium text-muted dark:bg-slate-900/50 dark:border-line/20">
              {tab === "active" ? "No active alerts." : "No managed alerts yet."}
            </div>
          )}

          {visibleAlerts.map((alert) => {
            const Icon = alert.icon;
            return (
              <article key={`${tab}-${alert.id}`} className={`rounded-xl border border-line/30 border-l-4 p-4 ${alert.tone}`}>
                <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-start">
                  <div className="grid grid-cols-[32px_minmax(0,1fr)] gap-3">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-paper dark:bg-slate-800/50">
                      <Icon className="h-5 w-5 text-red-500" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-base text-ink dark:text-brand-50">{alert.title}</strong>
                        <span className="rounded-full bg-paper px-2.5 py-1 text-xs font-medium text-muted dark:bg-slate-800/50">{alert.severity}</span>
                        <span className="rounded-full bg-paper px-2.5 py-1 text-xs font-medium text-muted dark:bg-slate-800/50">{alert.owner}</span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{alert.detail}</p>
                      <p className="mt-3 text-xs font-medium uppercase text-muted">
                        {tab === "active" ? alert.time : `Managed ${alert.resolvedAt}`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => (tab === "active" ? onResolve(alert.id) : onRestore(alert.id))}
                    className="min-h-9 rounded-md border border-line bg-paper px-4 text-sm font-medium text-brand-400 hover:bg-line/50 transition-colors dark:bg-slate-800/50 dark:border-line/20 dark:text-brand-300"
                  >
                    {tab === "active" ? "Mark Managed" : "Restore Alert"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </ModalShell>
  );
}

export function NotificationCenterModal({ notifications, readIds, status, onClose, onRead, onReadAll, onSendDemo }) {
  const [filter, setFilter] = useState("All");
  const filteredNotifications = notifications.filter((item) => {
    if (filter === "Unread") return !readIds.includes(item.id);
    if (filter === "All") return true;
    return item.audience === filter;
  });
  const unreadCount = notifications.filter((item) => !readIds.includes(item.id)).length;
  const supplierCount = notifications.filter((item) => item.audience === "Supplier").length;
  const customerCount = notifications.filter((item) => item.audience === "Customer").length;

  return (
    <ModalShell title="Notification Center" subtitle="Supplier and customer updates connected through Socket.IO." onClose={onClose} size="large">
      <div className="grid max-h-[calc(90vh-86px)] gap-3 overflow-y-auto px-5 py-5 sm:px-6">
        <div className="grid gap-3 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="grid gap-3 sm:grid-cols-4">
            <NotificationSummary label="Socket" value={status} connected={status === "Connected"} />
            <NotificationSummary label="Unread" value={String(unreadCount)} />
            <NotificationSummary label="Supplier" value={String(supplierCount)} />
            <NotificationSummary label="Customer" value={String(customerCount)} />
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => onSendDemo("Supplier")} className="min-h-9 rounded-md bg-brand-400/10 px-3 text-sm font-medium text-brand-400 hover:bg-brand-400/20 transition-colors dark:bg-brand-400/20 dark:text-brand-300">Send Supplier Notice</button>
            <button onClick={() => onSendDemo("Customer")} className="min-h-9 rounded-md bg-amber-100 px-3 text-sm font-medium text-amber-700 hover:bg-amber-200 transition-colors dark:bg-amber-950/40 dark:text-amber-200">Send Customer Notice</button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {["All", "Unread", "Supplier", "Customer", "System"].map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`min-h-9 rounded-md px-4 text-sm font-medium ${filter === item ? "bg-brand-400 text-slate-900" : "bg-line/50 text-muted dark:bg-line/30 dark:text-brand-300"}`}
              >
                {item}
              </button>
            ))}
          </div>
          <button onClick={onReadAll} className="min-h-9 rounded-md border border-line bg-paper px-4 text-sm font-medium text-muted hover:bg-line/50 transition-colors dark:bg-slate-900/50 dark:border-line/20 dark:text-brand-300">
            Mark All Read
          </button>
        </div>

        <div className="grid gap-3">
          {filteredNotifications.length === 0 && (
            <div className="rounded-lg border border-line/30 bg-paper px-4 py-8 text-center text-sm font-medium text-muted dark:bg-slate-900/50 dark:border-line/20">
              No notifications for this filter.
            </div>
          )}

          {filteredNotifications.map((notification) => {
            const isUnread = !readIds.includes(notification.id);
            return (
              <article key={notification.id} className={`rounded-xl border p-4 ${isUnread ? "border-brand-400/30 bg-brand-400/5" : "border-line/30 bg-paper"} dark:border-line/20 dark:bg-slate-900/50`}>
                <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium uppercase ${notification.audience === "Supplier" ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-200" : notification.audience === "Customer" ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-200" : "bg-line/50 text-muted dark:bg-line/30 dark:text-brand-300"}`}>
                        {notification.audience}
                      </span>
                      {isUnread && <span className="rounded-full bg-red-500 px-2.5 py-1 text-xs font-medium uppercase text-white">Unread</span>}
                      <span className="text-xs font-medium uppercase text-muted">{notification.time}</span>
                    </div>
                    <strong className="mt-3 block text-base text-ink dark:text-brand-50">{notification.title}</strong>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{notification.message}</p>
                    <p className="mt-3 text-xs font-medium uppercase text-muted">From {notification.source}</p>
                  </div>
                  <button
                    onClick={() => onRead(notification.id)}
                    disabled={!isUnread}
                    className="min-h-9 rounded-md border border-line bg-paper px-4 text-sm font-medium text-brand-400 hover:bg-line/50 transition-colors disabled:cursor-not-allowed disabled:text-muted dark:bg-slate-800/50 dark:border-line/20 dark:text-brand-300"
                  >
                    {isUnread ? "Mark Read" : "Read"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </ModalShell>
  );
}

export function NotificationSummary({ label, value, connected = false }) {
  return (
    <div className="rounded-lg border border-line/30 bg-paper px-4 py-3 dark:bg-slate-900/50 dark:border-line/20">
      <span className="text-xs font-medium uppercase tracking-wide text-muted">{label}</span>
      <strong className={`mt-1 block text-lg ${connected ? "text-brand-400" : "text-ink dark:text-brand-50"}`}>{value}</strong>
    </div>
  );
}