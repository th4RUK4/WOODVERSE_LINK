import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Download,
  Globe2,
  Grid3X3,
  Moon,
  RefreshCw,
  Search,
  ShoppingCart,
  Sun,
  TrendingUp,
  Truck,
  Wallet,
} from "lucide-react";
import { navigate } from "../../utils";
import { SupplierSidebar } from "./SupplierSidebar";
import { SupplierMetricCard, SupplierProgress } from "./shared";
import { getStoredSupplierNotifications } from "./storage.js";

export function SupplierDashboardPage({ theme, onToggleTheme }) {
  const [notice, setNotice] = useState("Inventory synchronized 12 minutes ago.");
  const [showDeliveryCalendar, setShowDeliveryCalendar] = useState(false);
  const [selectedDeliveryDay, setSelectedDeliveryDay] = useState(null);
  const deliveries = [
    { date: "Oct 25, 09:00", customer: "Demo Interiors", material: "Mahogany", badge: "bg-brand-400/10 text-brand-400 dark:bg-brand-400/20 dark:text-brand-300", volume: "450 m3" },
    { date: "Oct 25, 14:30", customer: "Demo Homes", material: "Satinwood", badge: "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-200", volume: "120 m3" },
    { date: "Oct 26, 11:00", customer: "Demo Furniture", material: "Teak Grade-A", badge: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-200", volume: "2,100 m3" },
  ];
  const visibleDeliveries = selectedDeliveryDay ? deliveries.filter((delivery) => getCalendarDay(delivery.date) === selectedDeliveryDay) : deliveries;
  const incomingNotifications = getStoredSupplierNotifications().slice(0, 3).map((item) => ({
    icon: ClipboardList,
    tone: item.priority === "High"
      ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
      : "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-200",
    title: item.title,
    time: item.time,
  }));
  const notifications = [
    ...incomingNotifications,
    { icon: ShoppingCart, tone: "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-200", title: "Silva Woodworks placed PO #8930 for Grade-A Teak.", time: "2 minutes ago" },
    { icon: AlertTriangle, tone: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-200", title: "Shipment #LV-721 is delayed due to weather in Galle.", time: "45 minutes ago" },
    { icon: ClipboardList, tone: "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-200", title: "Monthly Compliance Certificate for Logging Rights is now verified.", time: "3 hours ago" },
    { icon: CheckCircle2, tone: "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-200", title: "Payment of LKR 840,000 settled for PO #8812.", time: "Yesterday" },
  ];

  return (
    <main className="min-h-screen bg-paper text-ink dark:bg-slate-950 dark:text-brand-50">
      <div className="grid min-h-screen lg:grid-cols-[256px_minmax(0,1fr)]">
        <SupplierSidebar active="Dashboard" onUnavailable={(label) => setNotice(`${label} section will be available soon.`)} />

        <section className="min-w-0">
          <header className="flex min-h-16 items-center justify-between gap-3 border-b border-line/30 bg-paper/90 px-6 backdrop-blur dark:border-line/20 dark:bg-slate-950/95 xl:px-10">
            <label className="flex h-11 w-full max-w-[450px] min-w-0 items-center rounded-md border border-line bg-paper px-3 text-muted dark:border-line/20 dark:bg-slate-900/50 dark:text-brand-300">
              <Search className="h-5 w-5 shrink-0" />
              <input className="min-w-0 flex-1 bg-transparent px-3 outline-none dark:text-brand-50" placeholder="Search orders, materials, or shipments..." />
            </label>
            <div className="flex shrink-0 items-center gap-3">
              <button onClick={() => setNotice("Language selector opened.")} className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-line/50 transition-colors dark:text-brand-300 dark:hover:bg-line/30" aria-label="Language">
                <Globe2 className="h-5 w-5" />
              </button>
              <button
                onClick={onToggleTheme}
                className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-line/50 transition-colors dark:text-brand-300 dark:hover:bg-line/30"
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              >
                {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
              <button onClick={() => navigate("/supplier/apps")} className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-line/50 transition-colors dark:text-brand-300 dark:hover:bg-line/30" aria-label="Apps">
                <Grid3X3 className="h-5 w-5" />
              </button>
              <span className="hidden h-8 w-px bg-line/30 dark:bg-line/20 sm:block" />
              <div className="hidden text-right sm:block">
                <p className="font-bold leading-tight text-ink dark:text-brand-50">Demo Timber Co.</p>
                <p className="text-sm text-muted dark:text-brand-300">Verified Supplier</p>
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-full border-2 border-line/30 bg-brand-400 text-sm font-bold text-slate-900 dark:border-line/20 dark:bg-brand-400">
                LT
              </div>
            </div>
          </header>

          <div className="mx-auto grid max-w-[1040px] gap-8 px-6 py-9 xl:px-10">
            <div className="flex min-w-0 items-start justify-between gap-3 max-md:grid">
              <div className="min-w-0">
                <p className="text-lg text-brand-400">Good morning, Demo Timber</p>
                <h1 className="mt-1 break-words text-xl leading-snug text-ink dark:text-brand-50">Here's your operational overview for today, October 24th.</h1>
              </div>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => setNotice("Reports are ready for download.")} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-amber-500 bg-paper px-4 font-medium text-amber-700 hover:bg-amber-50 transition-colors dark:border-amber-500/60 dark:bg-slate-900/50 dark:text-amber-200">
                  <Download className="h-4 w-4" />
                  Download Reports
                </button>
                <button onClick={() => setNotice("Inventory update saved for Grade-A Teak and Mahogany.")} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-brand-400 px-4 font-medium text-slate-900 hover:bg-brand-300 transition-colors">
                  <RefreshCw className="h-4 w-4" />
                  Update Inventory
                </button>
              </div>
            </div>

            <div className="rounded-md border border-line/30 bg-paper/65 px-4 py-3 text-sm font-medium text-brand-400 shadow-sm dark:border-line/20 dark:bg-slate-900/50 dark:text-brand-300">
              {notice}
            </div>

            <section className="grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
              <SupplierMetricCard icon={ShoppingCart} title="New POs Today" value="12" helper="+8%" helperClass="text-green-600 dark:text-green-400" />
              <SupplierMetricCard icon={ClipboardList} title="Pending Orders" value="48" helper="Review Required" tone="bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-200" helperClass="text-amber-600 dark:text-amber-400" />
              <SupplierMetricCard icon={Truck} title="Active Shipments" value="08" helper="In Transit" tone="bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-200" />
              <SupplierMetricCard icon={Wallet} title="Monthly Revenue" value="LKR 4.2M" dark />
            </section>

            <section className="grid grid-cols-[minmax(0,1fr)_300px] gap-8 max-xl:grid-cols-1">
              <div className="grid gap-4">
                <article className="overflow-hidden rounded-lg border border-line/30 bg-paper shadow-sm dark:border-line/20 dark:bg-slate-900/50">
                  <div className="flex min-h-14 items-center justify-between gap-4 border-b border-line/30 px-6 dark:border-line/20">
                    <div>
                      <h2 className="text-lg font-bold text-brand-400">Upcoming Deliveries</h2>
                      <p className="text-sm text-muted">{selectedDeliveryDay ? `Showing Oct ${selectedDeliveryDay}` : "Showing all scheduled dates"}</p>
                    </div>
                    <button
                      onClick={() => {
                        setShowDeliveryCalendar((visible) => !visible);
                        setNotice(showDeliveryCalendar ? "Delivery calendar closed." : "Delivery calendar opened.");
                      }}
                      className="inline-flex min-h-9 items-center gap-2 rounded-md border border-line bg-paper px-3 font-medium text-brand-400 hover:bg-line/50 transition-colors dark:border-line/20 dark:bg-slate-900/50 dark:text-brand-300"
                    >
                      <CalendarCheck className="h-4 w-4" />
                      {showDeliveryCalendar ? "Hide Calendar" : "View Calendar"}
                    </button>
                  </div>
                  {showDeliveryCalendar && (
                    <SupplierDeliveryCalendar
                      deliveries={deliveries}
                      selectedDay={selectedDeliveryDay}
                      onSelectDay={(day) => {
                        setSelectedDeliveryDay(day);
                        setNotice(day ? `Delivery calendar filtered to Oct ${day}.` : "Delivery calendar showing all scheduled dates.");
                      }}
                    />
                  )}
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[620px] text-left">
                      <thead className="bg-paper/55 text-sm text-ink dark:bg-slate-800/50 dark:text-brand-300">
                        <tr>
                          {["Date", "Customer", "Material", "Volume", "Action"].map((head) => (
                            <th key={head} className="px-6 py-4 font-bold">{head}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {visibleDeliveries.map((delivery) => (
                          <tr key={`${delivery.customer}-${delivery.date}`} className="border-t border-line/30 dark:border-line/20">
                            <td className="px-6 py-5 font-medium">{delivery.date}</td>
                            <td className="px-6 py-5 font-bold text-ink dark:text-brand-50">{delivery.customer}</td>
                            <td className="px-6 py-5"><span className={`rounded px-2 py-1 text-[10px] font-medium uppercase ${delivery.badge}`}>{delivery.material}</span></td>
                            <td className="px-6 py-5 font-medium">{delivery.volume}</td>
                            <td className="px-6 py-5"><button onClick={() => setNotice(`Manifest opened for ${delivery.customer}.`)} className="font-medium text-amber-600 hover:text-amber-500 dark:text-amber-300">Manifest</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {visibleDeliveries.length === 0 && (
                    <div className="border-t border-line/30 px-6 py-8 text-center font-medium text-muted dark:border-line/20">
                      No deliveries scheduled for Oct {selectedDeliveryDay}.
                    </div>
                  )}
                  <button onClick={() => setNotice("Loaded 12 more scheduled deliveries.")} className="min-h-14 w-full border-t border-line/30 font-medium text-muted hover:bg-paper/50 transition-colors dark:border-line/20 dark:text-brand-300">Load 12 more deliveries</button>
                </article>

                <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
                  <article className="grid min-h-52 grid-cols-[116px_minmax(0,1fr)] items-center gap-4 rounded-lg border border-line/30 bg-paper p-4 shadow-sm dark:border-line/20 dark:bg-slate-900/50 max-sm:grid-cols-1">
                    <div className="grid h-24 w-24 place-items-center rounded-full border-4 border-brand-400 text-2xl font-bold text-brand-400 dark:border-brand-400 dark:text-brand-300">75%</div>
                    <div className="min-w-0">
                      <h3 className="font-medium text-ink dark:text-brand-50">Inventory Capacity</h3>
                      <p className="mt-2 leading-relaxed text-muted">Storage Yard A is reaching full capacity (4,200/5,000 m3).</p>
                      <button onClick={() => setNotice("Yard management view opened.")} className="mt-3 inline-flex items-center gap-1 font-medium text-brand-400 hover:text-brand-300 transition-colors">Manage Yard <ArrowRight className="h-4 w-4" /></button>
                    </div>
                  </article>

                  <article className="grid min-h-52 grid-cols-[70px_minmax(0,1fr)] items-center gap-8 rounded-lg border border-line/30 bg-paper p-4 shadow-sm dark:border-line/20 dark:bg-slate-900/50 max-sm:grid-cols-1">
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-400/10 text-brand-400 dark:bg-brand-400/20 dark:text-brand-300"><TrendingUp className="h-7 w-7" /></span>
                    <div className="min-w-0">
                      <h3 className="font-medium text-ink dark:text-brand-50">Teak Price Spike</h3>
                      <p className="mt-2 leading-relaxed text-muted">Global market prices for Grade-A Teak rose by 14% this week.</p>
                      <button onClick={() => setNotice("Market analysis opened for Grade-A Teak.")} className="mt-3 inline-flex items-center gap-1 font-medium text-brand-400 hover:text-brand-300 transition-colors">Market Analysis <ArrowRight className="h-4 w-4" /></button>
                    </div>
                  </article>
                </div>
              </div>

              <aside className="grid h-fit gap-4">
                <article className="rounded-lg border border-line/30 bg-paper p-4 shadow-sm dark:border-line/20 dark:bg-slate-900/50">
                  <div className="mb-6 flex items-center justify-between gap-4">
                    <h2 className="text-lg font-bold text-brand-400">Recent Notifications</h2>
                    <span className="rounded-full bg-red-500 px-2 py-1 text-[10px] font-medium uppercase text-white">3 New</span>
                  </div>
                  <div className="grid gap-3">
                    {notifications.map((item) => {
                      const Icon = item.icon;
                      return (
                        <article key={item.title} className="grid grid-cols-[40px_minmax(0,1fr)] gap-4">
                          <span className={`grid h-9 w-9 place-items-center rounded-full ${item.tone}`}><Icon className="h-5 w-5" /></span>
                          <div className="min-w-0">
                            <h3 className="break-words font-medium leading-snug text-ink dark:text-brand-50">{item.title}</h3>
                            <p className="mt-1 text-sm text-muted">{item.time}</p>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                  <button onClick={() => setNotice("All activity opened.")} className="mt-3 min-h-12 w-full border-t border-line/30 pt-4 font-medium text-brand-400 hover:text-brand-300 transition-colors dark:border-line/20">View All Activity</button>
                </article>

                <article className="rounded-lg border border-line/30 bg-line/50 p-4 shadow-sm dark:border-line/20 dark:bg-slate-900/50">
                  <h2 className="mb-5 font-bold text-ink dark:text-brand-50">Yard Status</h2>
                  <SupplierProgress label="Galle Main Yard" value="88% Full" percent="88%" />
                  <SupplierProgress label="Matara Transit Hub" value="32% Full" percent="32%" />
                  <div className="mt-3 border-t border-line/30 pt-6 dark:border-line/20">
                    <h3 className="mb-4 font-bold text-ink dark:text-brand-50">Logistics Partners</h3>
                    <div className="flex -space-x-2">
                      {["LK", "TR", "EX"].map((initials) => (
                        <span key={initials} className="grid h-9 w-9 place-items-center rounded-full border-2 border-line bg-paper text-xs font-bold text-brand-400 dark:border-line/20 dark:bg-slate-800/50 dark:text-brand-300">{initials}</span>
                      ))}
                      <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-line bg-paper/50 text-sm font-bold text-muted dark:border-line/20 dark:bg-slate-900/50 dark:text-brand-300">+4</span>
                    </div>
                  </div>
                </article>
              </aside>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}

export function SupplierDeliveryCalendar({ deliveries, selectedDay, onSelectDay }) {
  const days = Array.from({ length: 31 }, (_, index) => index + 1);
  const scheduledDays = deliveries.reduce((map, delivery) => {
    const day = getCalendarDay(delivery.date);
    if (!day) return map;
    return {
      ...map,
      [day]: [...(map[day] || []), delivery],
    };
  }, {});
  const selectedDeliveries = selectedDay ? scheduledDays[selectedDay] || [] : deliveries;

  return (
    <section className="grid grid-cols-[minmax(0,1fr)_260px] gap-3 border-b border-line/30 bg-paper/55 p-3 dark:border-line/20 dark:bg-slate-900/35 max-lg:grid-cols-1">
      <div className="rounded-md border border-line/30 bg-paper p-4 dark:border-line/20 dark:bg-slate-900/50">
        <div className="mb-4 flex min-w-0 items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">Delivery Calendar</p>
            <h3 className="text-xl font-bold text-ink dark:text-brand-50">October 2026</h3>
          </div>
          <button
            onClick={() => onSelectDay(null)}
            className={`min-h-9 rounded-md border px-3 text-sm font-bold ${
              selectedDay
                ? "border-line bg-paper text-brand-400 dark:border-line/20 dark:bg-slate-900/50 dark:text-brand-300"
                : "border-brand-400 bg-brand-400 text-slate-900"
            }`}
          >
            All
          </button>
        </div>
        <div className="grid grid-cols-7 gap-2 text-center">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <span key={day} className="py-1 text-xs font-medium uppercase text-muted">{day}</span>
          ))}
          {Array.from({ length: 4 }, (_, index) => (
            <span key={`blank-${index}`} />
          ))}
          {days.map((day) => {
            const events = scheduledDays[day] || [];
            const active = selectedDay === day;
            return (
              <button
                key={day}
                onClick={() => onSelectDay(day)}
                className={`relative grid min-h-12 place-items-center rounded-md border text-sm font-bold transition ${
                  active
                    ? "border-brand-400 bg-brand-400 text-slate-900"
                    : events.length
                      ? "border-green-200 bg-green-50 text-brand-400 hover:border-brand-400 dark:border-green-900 dark:bg-green-950/30 dark:text-green-200"
                      : "border-line/30 bg-paper text-ink hover:border-line dark:border-line/20 dark:bg-slate-900/50 dark:text-brand-300"
                }`}
                title={events.length ? `${events.length} scheduled deliver${events.length === 1 ? "y" : "ies"}` : "No deliveries scheduled"}
              >
                {day}
                {events.length > 0 && <span className={`absolute bottom-1 h-1.5 w-1.5 rounded-full ${active ? "bg-slate-900" : "bg-brand-400 dark:bg-green-200"}`} />}
              </button>
            );
          })}
        </div>
      </div>

      <aside className="rounded-md border border-line/30 bg-paper p-4 dark:border-line/20 dark:bg-slate-900/50">
        <h3 className="text-lg font-bold text-ink dark:text-brand-50">
          {selectedDay ? `Oct ${selectedDay}` : "All Deliveries"}
        </h3>
        <div className="mt-4 grid gap-3">
          {selectedDeliveries.length > 0 ? selectedDeliveries.map((delivery) => (
            <article key={`${delivery.customer}-${delivery.date}`} className="rounded-md border border-line/30 bg-paper p-3 dark:border-line/20 dark:bg-slate-900/50">
              <p className="text-xs font-medium uppercase text-muted">{delivery.date}</p>
              <h4 className="mt-1 break-words font-bold text-ink dark:text-brand-50">{delivery.customer}</h4>
              <p className="mt-1 text-sm text-muted">{delivery.material} - {delivery.volume}</p>
            </article>
          )) : (
            <p className="rounded-md border border-dashed border-line/30 p-4 text-sm font-medium text-muted dark:border-line/20">No delivery planned for this day.</p>
          )}
        </div>
      </aside>
    </section>
  );
}

export function getCalendarDay(dateLabel) {
  return Number(dateLabel.match(/\b(\d{1,2})\b/)?.[1]);
}