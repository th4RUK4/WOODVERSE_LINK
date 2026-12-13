import { useState } from "react";
import { Bell, BellOff, ShoppingCart, ChevronRight } from "lucide-react";
import { navigate, formatPrice } from "../../utils";
import { Footer } from "../../components/LayoutParts";
import { ProductMedia } from "../../components/ProductCard";
import { isRestockAlerted, toggleRestockAlert } from "../../lib/wishlist";
import { BackHome } from "./CatalogPage";
import { ProductSection } from "./HomePage";

export function ProductDetailsPage({ product, catalogItems = [], addToCart }) {
  const [alerted, setAlerted] = useState(() => (product ? isRestockAlerted(product.id) : false));
  const isOut = product?.stockType === "out";

  if (!product) {
    return (
      <>
        <section className="page-shell grid min-h-[calc(100svh-56px)] place-items-center py-10 text-center">
          <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Product not found</h1>
            <p className="mt-3 leading-relaxed text-slate-500 dark:text-slate-400">The selected WoodVerse item is no longer available in this catalog.</p>
            <button onClick={() => navigate("/shop")} className="mt-4 min-h-11 rounded-lg bg-forest px-6 py-3 font-bold text-white hover:bg-forest/90 transition-colors dark:hover:bg-forest/80">Back to Shop</button>
          </div>
        </section>
        <Footer />
      </>
    );
  }

  const details = [
    ["Material", product.tags[0] || "Solid wood"],
    ["Vendor", product.vendor],
    ["Room / Use", product.room],
    ["Availability", product.stock],
  ];
  const recommendations = catalogItems.filter((item) => item.id !== product.id && item.category === product.category).slice(0, 3);

  return (
    <>
      <section className="page-shell grid grid-cols-[minmax(0,1fr)_minmax(340px,480px)] gap-10 py-12 lg:gap-14 max-lg:grid-cols-1">
        <div className="min-w-0">
          <BackHome />
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="h-[clamp(300px,55vw,600px)] bg-slate-100 dark:bg-slate-800">
              <ProductMedia product={product} />
            </div>
          </div>
        </div>

        <aside className="min-w-0 self-start rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <p className="eyebrow">Product Details</p>
          <h1 className="mt-3 break-words text-3xl font-extrabold leading-tight text-slate-900 dark:text-slate-100">{product.name}</h1>
          <p className="mt-2 break-words text-sm uppercase tracking-wide text-slate-500 dark:text-slate-400">Vendor: {product.vendor}</p>
          <p className="mt-4 break-words text-base leading-relaxed text-slate-600 dark:text-slate-300">{product.description}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {product.tags.map((tag) => (
              <span key={tag} className="rounded-full border border-forest/30 bg-forest/5 px-3 py-1 text-sm font-semibold text-forest dark:border-forest/20 dark:bg-forest/10 dark:text-emerald-200">{tag}</span>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 max-sm:grid-cols-1">
            {details.map(([label, value]) => (
              <article key={label} className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
                <p className="text-xs font-extrabold uppercase text-slate-400 dark:text-slate-500">{label}</p>
                <strong className="mt-1 block break-words text-slate-900 dark:text-slate-100">{value}</strong>
              </article>
            ))}
          </div>

          <div className="mt-6 flex min-w-0 items-center justify-between gap-3 border-t border-slate-200 pt-6 dark:border-slate-700 max-sm:flex-col max-sm:items-stretch">
            <strong className="break-words text-3xl leading-tight text-forest dark:text-emerald-200">{formatPrice(product.price)}</strong>
            <div className="flex min-w-0 flex-wrap justify-end gap-3 max-sm:grid max-sm:w-full max-sm:grid-cols-1">
              <button
                onClick={() => {
                  if (isOut) {
                    setAlerted(toggleRestockAlert(product));
                    return;
                  }
                  addToCart(product);
                  navigate("/cart");
                }}
                className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 font-semibold text-white transition-all duration-200 ${isOut ? "bg-slate-200 text-slate-500 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-400 dark:hover:bg-slate-600" : "bg-forest hover:bg-forest/90 shadow-sm"}`}
                aria-pressed={isOut ? alerted : undefined}
              >
                {isOut ? (alerted ? <BellOff className="h-5 w-5" /> : <Bell className="h-5 w-5" />) : <ShoppingCart className="h-5 w-5" />}
                {isOut ? (alerted ? "Alert Set" : "Notify Me") : "Add to Cart"}
              </button>
            </div>
          </div>
        </aside>
      </section>

      {recommendations.length > 0 && (
        <ProductSection title="Related Items" subtitle="More products from the same collection" items={recommendations} addToCart={addToCart} />
      )}
      <Footer />
    </>
  );
}

export function ProductCardMedia({ product }) {
  return <ProductMedia product={product} />;
}