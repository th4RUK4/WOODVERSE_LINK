import { Bot, Sparkles } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { Button } from "./ui/Button";
import { navigate } from "../utils";

export function SectionHeading({ title, subtitle, action }) {
  return (
    <div className="mb-8 flex min-w-0 items-end justify-between gap-4 max-sm:flex-col max-sm:items-start">
      <div className="min-w-0">
        <h2 className="break-words text-2xl font-extrabold leading-snug text-ink dark:text-brand-100">{title}</h2>
        {subtitle && <p className="mt-1.5 break-words leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0 max-sm:w-full">{action}</div>}
    </div>
  );
}

export const footerRoutes = {
  "New Arrivals": "/shop",
  "Top Vendors": "/seller",
  "Timber Guides": "/features",
  "Special Offers": "/shop",
  "Teak Sourcing": "/furniture",
  "Mahogany Standards": "/furniture",
  "Forestry Policy": "/features",
  "Durability Testing": "/features",
};

export function Footer() {
  const openFooterLink = (link) => navigate(footerRoutes[link] || "/shop");

  return (
    <footer className="border-t border-line bg-paper dark:border-slate-800 dark:bg-forest-950">
      <div className="page-shell grid grid-cols-[1.8fr_.75fr_.85fr_1.7fr] gap-10 py-12 lg:gap-14 max-lg:grid-cols-2 max-sm:grid-cols-1">
        <div>
          <button onClick={() => navigate("/")} className="text-left" aria-label="WoodVerse home">
            <BrandLogo imageClassName="h-10 w-10" textClassName="text-xl font-extrabold text-action dark:text-brand-100" subtitleClassName="text-xs font-bold text-muted" />
          </button>
          <p className="mt-4 max-w-sm break-words leading-relaxed text-muted">Bridging the gap between traditional craftsmanship and modern living. WoodVerse is the digital destination for premium Sri Lankan timber products.</p>
        </div>
        <FooterLinks title="Marketplace" links={["New Arrivals", "Top Vendors", "Timber Guides", "Special Offers"]} onOpen={openFooterLink} />
        <FooterLinks title="Materials" links={["Teak Sourcing", "Mahogany Standards", "Forestry Policy", "Durability Testing"]} onOpen={openFooterLink} />
        <div>
          <h2 className="mb-6 font-extrabold text-ink dark:text-brand-100">Stay Updated</h2>
          <p className="break-words leading-relaxed text-muted">Join our mailing list for timber care tips and vendor releases.</p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              window.alert("You are subscribed to WoodVerse updates.");
              event.currentTarget.reset();
            }}
            className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2 max-sm:grid-cols-1"
          >
            <input type="email" required className="min-h-10 min-w-0 rounded-lg border border-line bg-white px-4 py-2 text-ink outline-none focus:border-action focus:ring-2 focus:ring-action/20 dark:border-slate-700 dark:bg-slate-800 dark:text-brand-100" placeholder="Your email address" />
            <Button type="submit" className="px-6 font-extrabold">Join</Button>
          </form>
        </div>
      </div>
      <div className="page-shell flex flex-wrap items-center justify-between gap-4 border-t border-line py-8 text-sm text-muted dark:border-slate-800 max-sm:flex-col">
        <span>© 2026 WoodVerse.</span>
        <nav className="flex flex-wrap gap-x-8 gap-y-3">
          {["Sustainability", "Vendor Policy", "Privacy"].map((link) => (
            <button key={link} onClick={() => window.alert(`${link} details opened.`)} className="text-left transition-colors hover:text-action dark:hover:text-brand-100">{link}</button>
          ))}
        </nav>
      </div>
    </footer>
  );
}

function FooterLinks({ title, links, onOpen }) {
  return (
    <div>
      <h2 className="mb-6 font-extrabold text-ink dark:text-brand-100">{title}</h2>
      <div className="grid gap-3 text-muted">
        {links.map((link) => (
          <button key={link} onClick={() => onOpen(link)} className="break-words text-left leading-snug transition-colors hover:text-action dark:hover:text-brand-100">{link}</button>
        ))}
      </div>
    </div>
  );
}

export function ChatLauncher({ hideOnMobile = false }) {
  return (
    <div className={`group fixed bottom-6 right-6 z-30 flex items-center gap-3 sm:bottom-8 sm:right-8 ${hideOnMobile ? "max-sm:hidden" : ""}`}>
      <div className="pointer-events-none hidden translate-x-2 rounded-xl border border-line bg-white/95 px-3 py-1.5 text-xs font-extrabold text-action opacity-0 shadow-lg backdrop-blur transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 dark:border-slate-800 dark:bg-slate-900/95 dark:text-brand-100 md:block">
        Ask WoodVerse AI
      </div>

      <button
        onClick={() => navigate("/chatbot")}
        className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-action p-3 text-white shadow-lg ring-1 ring-action/30 transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:bg-action-hover hover:shadow-xl active:translate-y-0 sm:h-16 sm:w-16"
        aria-label="Open chat assistant"
      >
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-transparent via-white/5 to-white/15 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <div className="relative flex items-center justify-center">
          <Bot className="h-7 w-7 transition-transform duration-300 group-hover:scale-110 sm:h-8 sm:w-8" />
          <Sparkles className="absolute -right-2 -top-1.5 h-3.5 w-3.5 text-wood transition-all duration-300 group-hover:rotate-12 group-hover:scale-125" />
        </div>

        <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-md bg-wood/70 opacity-60" />
          <span className="relative inline-flex h-3 w-3 rounded-md bg-wood ring-2 ring-white dark:ring-slate-900" />
        </span>
      </button>
    </div>
  );
}
