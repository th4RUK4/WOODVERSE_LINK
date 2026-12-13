import { useMemo } from "react";
import { TestimonialCard } from "./TestimonialCard";

const testimonials = [
  {
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    initials: "AP",
    name: "Ananya Perera",
    role: "Homeowner",
    location: "Colombo 07",
    verifiedBadge: "Verified Buyer",
    itemPurchased: "Purchased: Royal Majesty Living Set",
    rating: 5,
    date: "Ordered 3 weeks ago",
    quote: "Our custom solid-teak sofa arrived with flawless joinery. The milestone updates gave us peace of mind, and the delivery crew handled the apartment elevator without a scratch.",
  },
  {
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    initials: "KJ",
    name: "Kasun Jayasuriya",
    role: "Lead Craftsman, Moratuwa Crafts",
    location: "Moratuwa",
    verifiedBadge: "Verified Artisan",
    itemPurchased: "Workshop Partner since 2022",
    rating: 5,
    date: "Verified Maker",
    quote: "WoodVerse translates customer requests into clear fabrication specs. We know exact timber requirements and moisture grades before cutting a single board.",
  },
  {
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    initials: "DW",
    name: "Dulani Wickramasinghe",
    role: "Lead Architect, Studio Nawa",
    location: "Kandy",
    verifiedBadge: "Verified Trade Buyer",
    itemPurchased: "Custom Project: Boutique Villa Suite",
    rating: 5,
    date: "Trade Order • 1 month ago",
    quote: "Sourcing certified teak and mahogany across multiple villas used to take weeks of calling around. With WoodVerse, verified timber provenance and lead times are upfront.",
  },
  {
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    initials: "RF",
    name: "Rohan Fernando",
    role: "Founder, Ceylon Woods",
    location: "Kurunegala",
    verifiedBadge: "Verified Vendor",
    itemPurchased: "Vendor Partner • 180+ Orders",
    rating: 5,
    date: "Verified Maker",
    quote: "Having customer orders, material purchase orders, and payment tracking in one shared system transformed our workshop. We cut delivery delays by nearly 40%.",
  },
  {
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    initials: "SD",
    name: "Shenali De Silva",
    role: "Collector & Gift Buyer",
    location: "Battaramulla",
    verifiedBadge: "Verified Buyer",
    itemPurchased: "Purchased: Carved Keepsake Box",
    rating: 5,
    date: "Gift Purchase • 2 weeks ago",
    quote: "The handcarved jackwood box arrived in museum-grade packaging with natural beeswax aroma. You can feel the weight of genuine Sri Lankan craft the moment you hold it.",
  },
  {
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    initials: "NS",
    name: "Nimal Senanayake",
    role: "Director, Southern Timber Syndicate",
    location: "Galle",
    verifiedBadge: "Verified Supplier",
    itemPurchased: "Timber Supplier • 42 Logging Yards",
    rating: 5,
    date: "Verified Supplier",
    quote: "Suppliers finally have direct line-of-sight into upcoming production runs. We dispatch sustainably harvested logs directly to workshops when they actually need them.",
  },
];

export function TestimonialMarquee() {
  const doubled = useMemo(() => [...testimonials, ...testimonials], []);

  return (
    <section className="bg-[#edf3ee] py-16 dark:bg-[#14221d]">
      <div className="page-shell">
        <div className="mb-10 text-center">
          <span className="eyebrow">Real Stories & Reviews</span>
          <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl text-slate-900 dark:text-stone-100">
            Trusted by woodcraft teams & collectors
          </h2>
          <p className="mt-3 text-base text-[#5b6b64] dark:text-stone-300 max-w-xl mx-auto">
            From heirloom home furnishings to verified workshop operations across Sri Lanka.
          </p>
        </div>
      </div>

      <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <div className="flex animate-marquee hover:[animation-play-state:paused] py-4">
          {doubled.map((item, index) => (
            <TestimonialCard key={index} {...item} />
          ))}
        </div>
      </div>
    </section>
  );
}
