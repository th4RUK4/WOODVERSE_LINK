import { useState } from "react";
import { CreditCard, Banknote, Truck, CheckCircle2, ChevronRight } from "lucide-react";
import { apiRequest, formatPrice, DELIVERY_FEE, ASSURANCE_FEE } from "../../utils";
import { CheckoutHero, OrderSummary, Panel } from "./CartPage";

export function PaymentPage({ cart = [], setCart, catalogItems = [] }) {
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [isPlacing, setIsPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const orderItems = cart.length ? cart : catalogItems.slice(0, 2).map((item) => ({ ...item, quantity: 1 }));
  const subtotal = orderItems.reduce((sum, item) => sum + Number(item.price || 0) * (item.quantity || 1), 0);
  const delivery = orderItems.length ? DELIVERY_FEE : 0;
  const assurance = orderItems.length ? ASSURANCE_FEE : 0;
  const total = subtotal + delivery + assurance;
  const [confirmed, setConfirmed] = useState(null);

  const placeOrder = async () => {
    setError("");
    setNotice("");
    setIsPlacing(true);
    try {
      const savedAddress = (() => {
        try {
          return JSON.parse(localStorage.getItem("woodverse-shipping-address") || "null");
        } catch {
          return null;
        }
      })();
      const payload = {
        items: orderItems.map((item) => ({ id: item.databaseId || item.id, quantity: item.quantity || 1 })),
      };
      if (savedAddress) {
        payload.shippingAddress = savedAddress;
      }
      const result = await apiRequest("/api/orders", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setConfirmed(result);
      setCart?.([]);
      const createdOrder = result.order || null;
      const orderReference = result.orderId || createdOrder?.reference || createdOrder?.id;
      setNotice(result.requiresVendorApproval
        ? `Order ${orderReference || "confirmed"} placed. It is waiting for vendor approval before production tracking.`
        : `Order ${orderReference || "confirmed"} placed. Stock is available, so the vendor can fulfill it without manufacturing.`);
    } catch (requestError) {
      setError(requestError.message || "We could not place your order. Please try again.");
    } finally {
      setIsPlacing(false);
    }
  };

  const paymentMethods = [
    { id: "card", label: "Credit or debit card", icon: <CreditCard className="h-5 w-5" />, desc: "Visa, Mastercard, Amex — securely processed" },
    { id: "bank", label: "Bank transfer", icon: <Banknote className="h-5 w-5" />, desc: "Direct transfer, verified within 1 business day" },
    { id: "cod", label: "Cash on delivery deposit", icon: <Truck className="h-5 w-5" />, desc: "20% deposit now, balance on delivery" },
  ];

  return (
    <>
      <CheckoutHero title="Payment" subtitle="Choose a payment method. WoodVerse holds payment until vendors confirm readiness." active="Payment" back="/delivery" />
      <section className="page-shell grid grid-cols-[minmax(0,1fr)_minmax(320px,380px)] gap-8 pb-16 max-lg:grid-cols-1">
        <div className="grid gap-6">
          <Panel title="Payment Method" subtitle="Select how you want to complete this order.">
            <div className="grid gap-3">
              {paymentMethods.map((method) => (
                <label
                  key={method.id}
                  className={`flex min-w-0 items-start gap-4 rounded-xl border p-4 transition-all duration-200 ${paymentMethod === method.id ? "border-forest bg-forest/5 ring-2 ring-forest/20" : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600 dark:hover:bg-slate-800/50"}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id)}
                    className="mt-1 shrink-0 h-4 w-4 accent-forest focus:ring-forest/20"
                  />
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-forest/10 text-forest dark:bg-forest/20 dark:text-emerald-200">{method.icon}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{method.label}</p>
                    <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{method.desc}</p>
                  </div>
                  {paymentMethod === method.id && <CheckCircle2 className="h-5 w-5 shrink-0 text-forest" />}
                </label>
              ))}
            </div>
          </Panel>

          {paymentMethod === "card" && (
            <Panel title="Card Details" subtitle="Use test information for this prototype.">
              <div className="grid gap-4">
                <label className="grid min-w-0 gap-2 break-words font-semibold leading-snug text-slate-900 dark:text-slate-100">
                  Card number
                  <input className="min-h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-forest dark:focus:ring-forest/30" placeholder="4242 4242 4242 4242" />
                </label>
                <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
                  <label className="grid min-w-0 gap-2 break-words font-semibold leading-snug text-slate-900 dark:text-slate-100">
                    Expiry
                    <input className="min-h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-forest dark:focus:ring-forest/30" placeholder="MM/YY" />
                  </label>
                  <label className="grid min-w-0 gap-2 break-words font-semibold leading-snug text-slate-900 dark:text-slate-100">
                    CVC
                    <input className="min-h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-forest dark:focus:ring-forest/30" placeholder="123" />
                  </label>
                </div>
                <label className="grid min-w-0 gap-2 break-words font-semibold leading-snug text-slate-900 dark:text-slate-100">
                  Name on card
                  <input className="min-h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-forest dark:focus:ring-forest/30" placeholder="John Silva" />
                </label>
              </div>
            </Panel>
          )}

          {paymentMethod === "bank" && (
            <Panel title="Bank Transfer Details" subtitle="Transfer the full amount to the account below.">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/50">
                <div className="grid gap-3 text-sm">
                  <div className="flex justify-between"><span className="text-slate-500">Bank</span><strong className="text-slate-900 dark:text-slate-100">Bank of Ceylon</strong></div>
                  <div className="flex justify-between"><span className="text-slate-500">Account</span><strong className="text-slate-900 dark:text-slate-100 font-mono">1234 5678 9012 3456</strong></div>
                  <div className="flex justify-between"><span className="text-slate-500">Reference</span><strong className="text-slate-900 dark:text-slate-100 font-mono">WV-{Date.now().toString(36).toUpperCase()}</strong></div>
                  <div className="flex justify-between"><span className="text-slate-500">Amount</span><strong className="text-forest text-lg">{formatPrice(total)}</strong></div>
                </div>
                <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Include the reference in your transfer. Orders are confirmed within 1 business day of receipt.</p>
              </div>
            </Panel>
          )}

          {paymentMethod === "cod" && (
            <Panel title="Cash on Delivery" subtitle="Pay 20% deposit now, balance on delivery.">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/50">
                <div className="grid gap-3 text-sm">
                  <div className="flex justify-between"><span className="text-slate-500">Deposit (20%)</span><strong className="text-slate-900 dark:text-slate-100">{formatPrice(Math.round(total * 0.2))}</strong></div>
                  <div className="flex justify-between"><span className="text-slate-500">Balance on delivery</span><strong className="text-slate-900 dark:text-slate-100">{formatPrice(Math.round(total * 0.8))}</strong></div>
                  <div className="flex justify-between border-t border-slate-200 pt-3 dark:border-slate-700"><span className="text-slate-500">Total</span><strong className="text-forest text-lg">{formatPrice(total)}</strong></div>
                </div>
                <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Deposit is paid online now. Remaining balance is collected by the delivery driver. Cash and card accepted on delivery.</p>
              </div>
            </Panel>
          )}
        </div>

        <OrderSummary
          subtotal={subtotal}
          cta={isPlacing ? "Placing order..." : confirmed ? "Order placed" : `Pay ${formatPrice(total)}`}
          onAction={placeOrder}
          notice={notice}
          error={error}
          disabled={isPlacing || Boolean(confirmed)}
        />
        {confirmed?.pricing && (
          <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
            Charged amount confirmed by the server: {formatPrice(confirmed.pricing.total)}
          </p>
        )}
      </section>
    </>
  );
}