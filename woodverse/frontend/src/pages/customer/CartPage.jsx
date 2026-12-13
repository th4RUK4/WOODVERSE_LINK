import { ArrowLeft, ShoppingCart, X, ChevronRight } from "lucide-react";
import { navigate, formatPrice, DELIVERY_FEE, ASSURANCE_FEE } from "../../utils";
import { Footer } from "../../components/LayoutParts";
import { ProductCardMedia } from "./ProductDetailsPage";

export function CartPage({ cart, setCart }) {
  const subtotal = cart.reduce((sum, item) => sum + Number(item.price || 0) * (item.quantity || 1), 0);
  const updateQty = (id, delta) => setCart((items) => items.map((item) => (item.id === id || item.slugId === id) ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item));

  return (
    <>
      <CheckoutHero title="Your Cart" subtitle="Review your selected timber products before placing the order." active="Cart" back="/shop" />
      {cart.length === 0 ? (
        <section className="page-shell py-16">
          <div className="max-w-md mx-auto rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-forest/10 text-forest dark:bg-forest/20 dark:text-emerald-200">
              <ShoppingCart className="h-9 w-9" />
            </div>
            <h2 className="mt-6 text-2xl font-extrabold text-slate-900 dark:text-slate-100">Your cart is empty</h2>
            <p className="mt-3 break-words text-slate-500 dark:text-slate-400">Add products from the marketplace to start an order.</p>
            <button onClick={() => navigate("/shop")} className="mt-6 min-h-11 rounded-lg bg-forest px-8 font-extrabold text-white hover:bg-forest/90 transition-colors dark:hover:bg-forest/80">Browse Products</button>
          </div>
        </section>
      ) : (
        <section className="page-shell grid grid-cols-[minmax(0,1fr)_minmax(320px,380px)] gap-8 pb-16 max-lg:grid-cols-1">
          <div className="grid gap-6">
            <Panel title="Order Items" subtitle={`${cart.length} item{cart.length !== 1 ? "s" : ""} from verified vendors`} action={<button onClick={() => setCart([])} className="font-semibold text-forest hover:text-forest/80 transition-colors">Clear Cart</button>}>
              {cart.map((item) => (
                <article key={item.id} className="grid grid-cols-[120px_minmax(0,1fr)_auto] items-center gap-4 border-t border-slate-200 py-5 dark:border-slate-700 max-sm:grid-cols-[88px_minmax(0,1fr)] max-sm:gap-3">
                  <div className="h-24 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                    <ProductCardMedia product={item} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="break-words font-semibold leading-snug text-slate-900 dark:text-slate-100">{item.name}</h3>
                    <p className="mt-1 break-words text-sm uppercase tracking-wide leading-snug text-slate-500 dark:text-slate-400">Vendor: {item.vendor}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <button onClick={() => updateQty(item.id, -1)} className="qty-btn" aria-label="Decrease quantity" />
                      <span className="w-8 text-center font-semibold text-slate-900 dark:text-slate-100">{item.quantity}</span>
                      <button onClick={() => updateQty(item.id, 1)} className="qty-btn" aria-label="Increase quantity" />
                    </div>
                  </div>
                  <div className="grid justify-items-end gap-4 max-sm:col-span-2 max-sm:justify-items-start">
                    <strong className="break-words leading-tight text-forest dark:text-emerald-200">{formatPrice(item.price * item.quantity)}</strong>
                    <button onClick={() => setCart((items) => items.filter((row) => row.id !== item.id && row.slugId !== item.id))} className="grid h-9 w-9 place-items-center rounded-lg border border-rose-200 text-rose-500 hover:bg-rose-50 hover:border-rose-300 transition-colors dark:border-rose-900/30 dark:hover:bg-rose-900/20" aria-label="Remove item">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </Panel>
          </div>
          <OrderSummary subtotal={subtotal} cta="Proceed to Checkout" next="/delivery" />
        </section>
      )}
      <Footer />
    </>
  );
}

export function CheckoutHero({ title, subtitle, active, back }) {
  const steps = ["Cart", "Delivery", "Payment"];
  const links = { Cart: "/cart", Delivery: "/delivery", Payment: "/payment" };
  const activeIndex = steps.indexOf(active);

  return (
    <section className="page-shell grid grid-cols-[minmax(0,1fr)_auto] items-end gap-8 py-10 max-lg:grid-cols-1">
      <div className="min-w-0">
        <button onClick={() => navigate(back)} className="mb-6 inline-flex items-center gap-2 font-semibold text-forest dark:text-emerald-200 hover:text-forest/80 transition-colors"><ArrowLeft className="h-4 w-4 shrink-0" /> Back</button>
        <p className="eyebrow">Secure Checkout</p>
        <h1 className="mt-2 break-words text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h1>
        <p className="mt-4 max-w-2xl break-words text-lg leading-relaxed text-slate-500 dark:text-slate-400">{subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-slate-200/70 bg-[#eceef1] p-1.5 shadow-inner dark:border-white/10 dark:bg-[#192420]">
        {steps.map((step, index) => (
          <button
            key={step}
            onClick={() => navigate(links[step])}
            className={`min-w-0 rounded-xl px-5 py-2 text-sm font-semibold transition-all duration-200 ${
              index === activeIndex
                ? "bg-white text-[#253243] shadow-[0_2px_5px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#25352f] dark:text-emerald-100"
                : index < activeIndex
                ? "bg-transparent text-[#1c614f] font-semibold hover:text-[#164d40] dark:text-emerald-300"
                : "bg-transparent text-[#5a6878] hover:text-[#253243] dark:text-stone-400 dark:hover:text-stone-100"
            }`}
          >
            {step}
          </button>
        ))}
      </div>
    </section>
  );
}

export function Panel({ title, subtitle, action, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-6 flex min-w-0 justify-between gap-3 max-sm:flex-col"><div className="min-w-0"><h2 className="break-words text-xl font-extrabold leading-tight">{title}</h2>{subtitle && <p className="mt-1.5 break-words text-slate-500 dark:text-slate-400">{subtitle}</p>}</div>{action && <div className="shrink-0">{action}</div>}</div>
      {children}
    </section>
  );
}

export function OrderSummary({ subtotal, cta, next, onAction, notice, error, disabled }) {
  const delivery = subtotal ? DELIVERY_FEE : 0;
  const assurance = subtotal ? ASSURANCE_FEE : 0;
  const total = subtotal + delivery + assurance;

  return (
    <aside className="sticky top-24 self-start rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 max-lg:static">
      <h2 className="text-xl font-extrabold">Order Summary</h2>
      <div className="mt-3 grid gap-3">
        {[["Subtotal", subtotal], ["Delivery", delivery], ["Platform assurance", assurance]].map(([label, value]) => (
          <div key={label} className="flex min-w-0 justify-between gap-4 border-b border-slate-200 py-3 dark:border-slate-700">
            <span className="min-w-0 break-words text-slate-500 dark:text-slate-400">{label}</span>
            <strong className="shrink-0 text-slate-900 dark:text-slate-100">{formatPrice(value)}</strong>
          </div>
        ))}
        <div className="flex min-w-0 justify-between gap-4 py-4 text-lg font-extrabold text-slate-900 dark:text-slate-100 border-t border-slate-200 dark:border-slate-700">
          <span>Total</span>
          <strong className="shrink-0 text-forest dark:text-emerald-200">{formatPrice(total)}</strong>
        </div>
      </div>
      <button
        onClick={() => (onAction ? onAction() : navigate(next))}
        disabled={disabled}
        className="mt-5 grid min-h-12 w-full place-items-center rounded-lg bg-forest font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-400 hover:bg-forest/90 transition-colors dark:hover:bg-forest/80"
      >
        {cta}
        <ChevronRight className="h-5 w-5" />
      </button>
      {notice && <p className="mt-4 rounded-lg border border-forest/30 bg-forest/5 p-3 text-sm font-semibold text-forest dark:border-forest/20 dark:bg-forest/10 dark:text-emerald-200">{notice}</p>}
      {error && <p role="alert" className="mt-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm font-semibold text-rose-700 dark:border-rose-900/30 dark:bg-rose-900/20 dark:text-rose-300">{error}</p>}
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Payments are held until vendor stock and delivery readiness are confirmed.</p>
    </aside>
  );
}