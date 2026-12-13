import { useState, useEffect } from "react";
import { Phone, MapPin, Clock, ChevronRight } from "lucide-react";
import { CheckoutHero, OrderSummary, Panel } from "./CartPage";
import { navigate } from "../../utils";

const DEFAULT_ADDRESS = {
  fullName: "Demo Customer",
  phone: "+94 77 000 0000",
  street: "12 Lake Road, Colombo 08",
  city: "Colombo",
  postalCode: "00800",
  deliveryOption: "Standard (3–5 business days)",
  instructions: "Ground floor, no elevator. Call 30 mins before arrival.",
};

export function DeliveryPage({ cart = [] }) {
  const subtotal = cart.reduce((sum, item) => sum + Number(item.price || 0) * (item.quantity || 1), 0);
  const [address, setAddress] = useState(() => {
    try {
      const saved = localStorage.getItem("woodverse-shipping-address");
      return saved ? JSON.parse(saved) : DEFAULT_ADDRESS;
    } catch {
      return DEFAULT_ADDRESS;
    }
  });

  const updateField = (field, value) => {
    setAddress((prev) => {
      const next = { ...prev, [field]: value };
      try {
        localStorage.setItem("woodverse-shipping-address", JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const handleContinue = () => {
    try {
      localStorage.setItem("woodverse-shipping-address", JSON.stringify(address));
    } catch { }
    navigate("/payment");
  };

  return (
    <>
      <CheckoutHero title="Delivery Details" subtitle="Confirm receiving address, delivery window, and handling instructions." active="Delivery" back="/cart" />
      <section className="page-shell grid grid-cols-[minmax(0,1fr)_minmax(320px,380px)] gap-8 pb-16 max-lg:grid-cols-1">
        <Panel title="Shipping Address" subtitle="Large furniture needs an accessible delivery entrance.">
          <DeliveryForm address={address} onChange={updateField} />
        </Panel>
        <OrderSummary subtotal={subtotal} cta="Continue to Payment" onAction={handleContinue} />
      </section>
    </>
  );
}

function DeliveryForm({ address = DEFAULT_ADDRESS, onChange }) {
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
        <label className="grid min-w-0 gap-2 break-words font-semibold leading-snug text-slate-900 dark:text-slate-100">
          Full name
          <input
            value={address.fullName || ""}
            onChange={(e) => onChange?.("fullName", e.target.value)}
            className="min-h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-forest dark:focus:ring-forest/30"
            placeholder="John Silva"
          />
        </label>
        <label className="grid min-w-0 gap-2 break-words font-semibold leading-snug text-slate-900 dark:text-slate-100">
          Phone number
          <input
            type="tel"
            value={address.phone || ""}
            onChange={(e) => onChange?.("phone", e.target.value)}
            className="min-h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-forest dark:focus:ring-forest/30"
            placeholder="+94 7X XXX XXXX"
          />
        </label>
      </div>
      <label className="grid min-w-0 gap-2 break-words font-semibold leading-snug text-slate-900 dark:text-slate-100">
        Street address
        <input
          value={address.street || ""}
          onChange={(e) => onChange?.("street", e.target.value)}
          className="min-h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-forest dark:focus:ring-forest/30"
          placeholder="12 Lake Road, Colombo 08"
        />
      </label>
      <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
        <label className="grid min-w-0 gap-2 break-words font-semibold leading-snug text-slate-900 dark:text-slate-100">
          City / District
          <input
            value={address.city || ""}
            onChange={(e) => onChange?.("city", e.target.value)}
            className="min-h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-forest dark:focus:ring-forest/30"
            placeholder="Colombo"
          />
        </label>
        <label className="grid min-w-0 gap-2 break-words font-semibold leading-snug text-slate-900 dark:text-slate-100">
          Postal code
          <input
            value={address.postalCode || ""}
            onChange={(e) => onChange?.("postalCode", e.target.value)}
            className="min-h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-forest dark:focus:ring-forest/30"
            placeholder="00800"
          />
        </label>
      </div>

      <fieldset className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
        <legend className="mb-3 text-sm font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">Delivery Options</legend>
        <div className="grid gap-3">
          {["Standard (3–5 business days)", "Express (1–2 business days, +LKR 2,500)", "Scheduled (pick a date)"].map((opt) => (
            <label key={opt} className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-700 hover:bg-white hover:border-slate-200 border border-transparent cursor-pointer transition-colors dark:text-slate-300 dark:hover:bg-slate-800/50 dark:hover:border-slate-700">
              <input
                type="radio"
                name="delivery"
                className="h-4 w-4 text-forest focus:ring-forest/20"
                checked={address.deliveryOption === opt}
                onChange={() => onChange?.("deliveryOption", opt)}
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="grid min-w-0 gap-2 break-words font-semibold leading-snug text-slate-900 dark:text-slate-100">
        Special instructions (floor access, elevator, preferred time)
        <textarea
          rows={3}
          value={address.instructions || ""}
          onChange={(e) => onChange?.("instructions", e.target.value)}
          className="min-h-[80px] min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-forest dark:focus:ring-forest/30"
          placeholder="Ground floor, no elevator. Call 30 mins before arrival."
        />
      </label>
    </div>
  );
}