export function AdminMetricCard({ icon: Icon, label, value, trend }) {
  return (
    <article className="min-h-[128px] rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#EFF6FF] text-[#1E3A8A]"><Icon className="h-5 w-5" /></span>
        <span className="text-xs font-medium text-[#475569]">{trend}</span>
      </div>
      <p className="mt-4 text-sm font-medium text-[#475569]">{label}</p>
      <strong className="mt-2 block text-2xl font-medium tabular-nums text-[#0F172A]">{value}</strong>
    </article>
  );
}

export function AdminPanel({ title, detail, action, onAction, children }) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
      <div className="flex items-start justify-between gap-4 px-6 py-5">
        <div>
          <h3 className="text-xl font-bold text-[#0F172A]">{title}</h3>
          <p className="text-sm text-[#475569]">{detail}</p>
        </div>
        {action && <button onClick={onAction} className="text-sm font-medium text-[#1E3A8A] transition-colors hover:text-[#172554]">{action}</button>}
      </div>
      {children}
    </section>
  );
}

export function HealthLine({ label, status, value, tone }) {
  return (
    <div className="mb-5">
      <div className="mb-2 flex items-center justify-between gap-3 text-sm font-medium">
        <span>{label}</span>
        <span className="rounded bg-[#EFF6FF] px-2 py-1 text-xs font-medium uppercase text-[#1E40AF]">{status}</span>
      </div>
      <div className="h-1.5 rounded-full bg-[#E2E8F0]"><div className={`h-full rounded-full ${tone}`} style={{ width: `${value}%` }} /></div>
    </div>
  );
}

export function ActivityItem({ item }) {
  const Icon = item.icon;
  return (
    <article className="grid grid-cols-[28px_minmax(0,1fr)] gap-3">
      <span className={`grid h-7 w-7 place-items-center rounded-full bg-[#F1F5F9] ${item.tone}`}><Icon className="h-4 w-4" /></span>
      <div>
        <h4 className="text-sm font-medium leading-snug text-[#0F172A]">{item.title}</h4>
        <p className="mt-1 text-sm leading-snug text-[#475569]">{item.detail}</p>
        <span className="mt-1 block text-xs font-medium uppercase text-[#475569]">{item.time}</span>
      </div>
    </article>
  );
}