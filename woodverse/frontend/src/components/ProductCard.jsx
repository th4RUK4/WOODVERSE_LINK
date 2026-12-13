import { useState } from "react";
import { Bell, Heart, ShoppingCart } from "lucide-react";
import { CroppedImage } from "./CroppedImage";
import { Button } from "./ui/Button";
import { Card } from "./ui/Card";
import { formatPrice, navigate } from "../utils";
import { isRestockAlerted, isWishlisted, toggleRestockAlert, toggleWishlist } from "../lib/wishlist";

const stockConfig = {
  in:  { bg: "bg-brand-400",  text: "text-slate-900" },
  low: { bg: "bg-amber-500",  text: "text-white" },
  out: { bg: "bg-slate-500",  text: "text-white" },
};

export function ProductMedia({ product }) {
  if (product.image) {
    return <CroppedImage src={product.image} label={product.name} />;
  }

  if (product.crop) {
    return <CroppedImage crop={product.crop} label={product.name} />;
  }

  return (
    <div className="grid h-full place-items-center bg-slate-100 dark:bg-slate-800">
      <span className="grid h-20 w-20 place-items-center rounded-full bg-white/80 text-xl font-medium text-brand-400 dark:bg-slate-700/80 dark:text-brand-300">
        {product.name.split(" ").map((word) => word[0]).join("").slice(0, 2)}
      </span>
    </div>
  );
}

export function ProductCard({ product, onAdd }) {
  const [saved, setSaved] = useState(() => isWishlisted(product.id, product.slugId));
  const [alerted, setAlerted] = useState(() => isRestockAlerted(product.id, product.slugId));

  const stock = stockConfig[product.stockType];
  const isOut = product.stockType === "out";

  return (
    <Card variant="interactive" className="group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[3/2] overflow-hidden bg-slate-100 dark:bg-slate-800">
        <button onClick={() => navigate(`/products/${product.id}`)} className="block h-full w-full text-left" aria-label={`View details for ${product.name}`}>
          <ProductMedia product={product} />
        </button>

        <button
          onClick={() => setSaved(toggleWishlist(product))}
          className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full shadow-md transition-colors ${saved ? "bg-red-500 text-white" : "bg-white/90 text-brand-400 dark:bg-slate-800/90 dark:text-brand-300"} hover:bg-line/50 dark:hover:bg-line/30`}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
        >
          <Heart className="h-5 w-5" fill={saved ? "currentColor" : "none"} strokeWidth={saved ? 0 : 2} />
        </button>

        <span className={`absolute bottom-3 left-3 rounded-md px-2 py-0.5 text-[10px] font-medium ${stock.bg} ${stock.text}`}>
          {product.stock}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <button onClick={() => navigate(`/products/${product.id}`)} className="text-left">
          <h3 className="break-words text-base font-medium leading-snug text-ink transition-colors group-hover:text-brand-400 dark:text-brand-50 dark:group-hover:text-brand-300">{product.name}</h3>
        </button>

        <p className="mt-2 text-sm text-muted">Vendor: {product.vendor}</p>

        {product.description && (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{product.description}</p>
        )}

        <div className="mt-3 flex min-h-7 flex-wrap gap-1.5">
          {product.tags.map((tag) => (
            <span key={tag} className="rounded-md border border-line/30 bg-line/50 px-2 py-0.5 text-[11px] font-medium text-muted dark:bg-line/30 dark:border-line/20">{tag}</span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <strong className="min-w-0 break-words text-lg leading-tight text-brand-400 dark:text-brand-300">{formatPrice(product.price)}</strong>

          <div className="flex gap-2">
            <button
              onClick={() => {
                if (isOut) {
                  setAlerted(toggleRestockAlert(product));
                  return;
                }
                onAdd?.(product);
              }}
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg transition-colors ${isOut ? "bg-slate-100 text-slate-400 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-500" : "bg-brand-400 text-slate-900 hover:bg-brand-300 dark:bg-brand-400 dark:hover:bg-brand-300"}`}
              aria-label={isOut ? (alerted ? `Cancel restock alert for ${product.name}` : `Notify me when ${product.name} is available`) : `Add ${product.name} to cart`}
              aria-pressed={isOut ? alerted : undefined}
            >
              {isOut ? <Bell className="h-5 w-5" fill={alerted ? "currentColor" : "none"} strokeWidth={alerted ? 0 : 2} /> : <ShoppingCart className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}