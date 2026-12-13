import { useState } from "react";
import { CheckCircle2, MapPin, Quote, Star } from "lucide-react";
import { Card } from "./ui/Card";

export function TestimonialCard({
  avatar,
  initials,
  name,
  role,
  location,
  verifiedBadge = "Verified Buyer",
  itemPurchased,
  quote,
  rating = 5,
  date = "Verified Order",
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <Card className="group relative mx-3.5 flex w-[88vw] max-w-[390px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-forest/40 hover:shadow-xl dark:border-white/10 dark:bg-[#18231f] sm:w-[390px]">
      {/* Decorative subtle background quote watermark */}
      <Quote className="pointer-events-none absolute right-4 top-4 h-16 w-16 text-slate-100 opacity-60 transition-transform duration-300 group-hover:scale-110 dark:text-white/5" />

      <div>
        {/* Top bar: Stars + Score + Date */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5 dark:border-white/10">
          <div className="flex items-center gap-1.5">
            <div className="flex text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${i < rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700"}`}
                />
              ))}
            </div>
            <span className="text-xs font-black text-slate-800 dark:text-stone-200">{rating}.0</span>
          </div>

          <span className="text-[11px] font-semibold text-slate-500 dark:text-stone-400">{date}</span>
        </div>

        {/* Testimonial Quote */}
        <p className="relative z-10 mt-3.5 text-sm font-normal leading-relaxed text-slate-700 dark:text-stone-200 sm:text-[14.5px]">
          “{quote}”
        </p>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-3.5 dark:border-white/10">
        {/* Purchased item or trade specialty pill */}
        {itemPurchased && (
          <div className="mb-3 flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-[#14533d] ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/30">
              {itemPurchased}
            </span>
          </div>
        )}

        {/* User profile row: Avatar + Name + Role & Location + Verified badge */}
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            {avatar && !imgError ? (
              <img
                src={avatar}
                alt={name}
                onError={() => setImgError(true)}
                className="h-10 w-10 rounded-full object-cover ring-2 ring-forest/20 dark:ring-white/20"
              />
            ) : (
              <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#1c614f] to-[#123e32] text-xs font-black tracking-wider text-white shadow-sm ring-2 ring-forest/20">
                {initials}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <strong className="truncate text-sm font-extrabold text-slate-900 dark:text-stone-100">{name}</strong>
              <span className="inline-flex shrink-0 items-center text-emerald-600 dark:text-emerald-400" title={verifiedBadge}>
                <CheckCircle2 className="h-3.5 w-3.5 fill-emerald-100 dark:fill-emerald-950" />
              </span>
            </div>

            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-stone-400">
              <span className="font-medium text-slate-600 dark:text-stone-300">{role}</span>
              {location && (
                <>
                  <span className="text-slate-300 dark:text-stone-600">•</span>
                  <span className="flex items-center gap-0.5">
                    <MapPin className="h-2.5 w-2.5 text-slate-400" />
                    {location}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

