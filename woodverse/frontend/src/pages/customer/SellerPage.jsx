import { Quote, ChevronRight } from "lucide-react";
import { CroppedImage } from "../../components/CroppedImage";
import { Footer } from "../../components/LayoutParts";
import { crop } from "../../data/catalog";
import { Panel } from "./CartPage";
import { BackHome } from "./CatalogPage";

function SellerApplicationForm() {
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
        <label className="grid min-w-0 gap-2 break-words font-semibold leading-snug text-slate-900 dark:text-slate-100">
          Business name
          <input className="min-h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-forest dark:focus:ring-forest/30" placeholder="Ceylon Woods" />
        </label>
        <label className="grid min-w-0 gap-2 break-words font-semibold leading-snug text-slate-900 dark:text-slate-100">
          Registration number
          <input className="min-h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-forest dark:focus:ring-forest/30" placeholder="WV-VEN-0001" />
        </label>
      </div>
      <label className="grid min-w-0 gap-2 break-words font-semibold leading-snug text-slate-900 dark:text-slate-100">
        Business email
        <input type="email" className="min-h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-forest dark:focus:ring-forest/30" placeholder="admin@ceylonwoods.lk" />
      </label>
      <label className="grid min-w-0 gap-2 break-words font-semibold leading-snug text-slate-900 dark:text-slate-100">
        Description
        <textarea rows={3} className="min-h-[80px] min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-forest dark:focus:ring-forest/30" placeholder="Specializing in Burmese Teak reproductions since 1992..." />
      </label>
    </div>
  );
}

export function SellerPage() {
  return (
    <>
      <section className="page-shell grid grid-cols-[minmax(0,1fr)_minmax(260px,360px)] items-center gap-8 py-8 lg:gap-12 max-lg:grid-cols-1">
        <div className="min-w-0"><BackHome /><p className="eyebrow">Seller Program</p><h1 className="break-words text-4xl font-bold leading-tight sm:text-5xl">Sell Furniture and Wooden Products on WoodVerse</h1><p className="mt-3 max-w-2xl break-words text-lg leading-relaxed text-slate-500 dark:text-stone-400">Join a marketplace built for Sri Lankan woodcraft, custom furniture requests, managed payments, and delivery coordination.</p></div>
        <div className="overflow-hidden rounded-2xl bg-white shadow-lg dark:bg-slate-900"><div className="h-64"><CroppedImage crop={crop.sideboard} label="Seller product" /></div><div className="p-5"><strong className="break-words text-forest dark:text-emerald-200">Vendor profile review</strong><p className="mt-1 break-words leading-snug text-slate-500 dark:text-slate-400">Typical approval in 2-3 business days</p></div></div>
      </section>
      <section className="page-shell grid grid-cols-[.95fr_1.05fr] gap-8 pb-16 max-lg:grid-cols-1">
        <Panel title="What Sellers Get" subtitle="Tools for listing, quoting, and fulfilling custom wood products."><div className="grid gap-4">{["Verified Marketplace Profile", "Order and Quote Management", "Payment and Delivery Support"].map((item, index) => <article key={item} className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50"><span className="font-extrabold text-forest dark:text-emerald-200">{String(index + 1).padStart(2, "0")}</span><h3 className="mt-1 break-words font-bold leading-snug">{item}</h3><p className="mt-2 break-words leading-snug text-slate-500 dark:text-slate-400">Showcase products and manage marketplace workflows.</p></article>)}</div></Panel>
        <Panel title="Seller Application" subtitle="Submit your workshop details for review."><SellerApplicationForm /><button onClick={() => window.alert("Seller application submitted for review.")} className="mt-4 w-full min-h-11 rounded-lg bg-forest px-6 font-bold text-white hover:bg-forest/90 transition-colors dark:hover:bg-forest/80">Submit Application</button></Panel>
      </section>
      <Footer />
    </>
  );
}