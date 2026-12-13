import { Warehouse } from "lucide-react";

export function SupplierMetricCard({ icon: Icon, title, value, helper, helperClass = "text-brand-400 dark:text-brand-300", tone = "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-200", dark = false }) {
  return (
    <article className={`relative min-h-[120px] overflow-hidden rounded-lg border border-line/30 p-4 shadow-sm dark:border-line/20 ${dark ? "bg-brand-600 text-white dark:bg-brand-700" : "bg-paper text-ink dark:bg-slate-900/50 dark:text-brand-50"}`}>
      {dark && <Warehouse className="absolute -bottom-8 -right-6 h-28 w-28 text-white/5" />}
      <div className="mb-3 flex items-start justify-between gap-4">
        <span className={`grid h-9 w-9 place-items-center rounded-md ${dark ? "bg-brand-400/20 text-white" : tone}`}><Icon className="h-6 w-6" /></span>
        {helper && <span className={`max-w-[110px] text-right font-medium leading-snug ${dark ? "text-white/80" : helperClass}`}>{helper}</span>}
      </div>
      <h2 className={`text-sm font-medium uppercase tracking-wide ${dark ? "text-white/70" : "text-muted"}`}>{title}</h2>
      <p className={`mt-2 text-lg font-medium ${dark ? "text-white" : "text-brand-400 dark:text-brand-300"}`}>{value}</p>
    </article>
  );
}

export function SupplierProgress({ label, value, percent }) {
  return (
    <div className="mb-4">
      <div className="mb-2 flex justify-between gap-3 text-xs font-medium text-ink dark:text-brand-50">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="h-2 rounded-full bg-line/50 dark:bg-line/30">
        <span className="block h-full rounded-full bg-brand-400 dark:bg-brand-400" style={{ width: percent }} />
      </div>
    </div>
  );
}

export function SupplierProfileField({ label, name, defaultValue, type = "text" }) {
  return (
    <label className="grid min-w-0 gap-2">
      <span className="text-sm font-medium text-muted">{label}</span>
      <input required name={name} type={type} defaultValue={defaultValue} className="min-h-11 min-w-0 rounded-md border border-line bg-paper px-4 outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400 dark:border-line/20 dark:bg-slate-900/50 dark:text-brand-50" />
    </label>
  );
}

export function ProfileInfoRow({ label, value }) {
  return (
    <div className="flex justify-between gap-4 rounded-md bg-line/50 p-3 dark:bg-slate-900/50 dark:border-line/20">
      <span className="text-muted">{label}</span>
      <strong className="text-right text-ink dark:text-brand-50">{value}</strong>
    </div>
  );
}