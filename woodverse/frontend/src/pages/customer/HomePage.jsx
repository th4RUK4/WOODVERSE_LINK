import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Facebook,
  Factory,
  Instagram,
  Linkedin,
  Mail,
  Menu,
  MapPin,
  MessageSquare,
  PackageCheck,
  Phone,
  Play,
  Quote,
  Search,
  Send,
  Star,
  ShoppingCart,
  Store,
  Sun,
  Truck,
  Warehouse,
  UserRound,
  Users,
  X,
  Zap,
  Shield,
} from "lucide-react";
import { navigate } from "../../utils";
import { SectionHeading } from "../../components/LayoutParts";
import { ProductCard } from "../../components/ProductCard";
import { CroppedImage } from "../../components/CroppedImage";
import { TestimonialMarquee } from "../../components/TestimonialMarquee";
import { vendors, products, categories } from "../../data/catalog";

const featuredProducts = products.filter((product) => product.stockType !== "out").slice(0, 6);

const traditionalTools = [
  ["Adze", "වෑය", "wēya", "Its blade sits across the handle and shaves wood from beams and other large pieces of timber."],
  ["Axe", "පොරව", "porawa", "Used to chop, split, and roughly shape timber."],
  ["Hand saw", "අත් කියත", "ath kiyatha", "Cuts boards and beams to size."],
  ["Wood chisel", "නියන", "niyana", "Cuts slots for joints and shapes carved details."],
  ["Hand plane", "යත්ත", "yaththa", "Removes thin shavings to flatten board faces and straighten edges."],
  ["Hand drill", "අත් බුරුමය", "ath burumaya", "Bores holes for wooden pegs and other fastenings."],
  ["Wooden mallet", "ලී මිටිය", "lī mitiya", "Taps chisels and seats wooden joints."],
];

const traditionalTools = [
  ["Adze", "වෑය", "wēya", "Its blade sits across the handle and shaves wood from beams and other large pieces of timber."],
  ["Axe", "පොරව", "porawa", "Used to chop, split, and roughly shape timber."],
  ["Hand saw", "අත් කියත", "ath kiyatha", "Cuts boards and beams to size."],
  ["Wood chisel", "නියන", "niyana", "Cuts slots for joints and shapes carved details."],
  ["Hand plane", "යත්ත", "yaththa", "Removes thin shavings to flatten board faces and straighten edges."],
  ["Hand drill", "අත් බුරුමය", "ath burumaya", "Bores holes for wooden pegs and other fastenings."],
  ["Wooden mallet", "ලී මිටිය", "lī mitiya", "Taps chisels and seats wooden joints."],
];

export function HomePage({ addToCart }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePreview, setActivePreview] = useState(0);
  const [openFaq, setOpenFaq] = useState(-1);
  const [contactSent, setContactSent] = useState(false);
  const previewImages = [
    ["/assets/home-hero.webp", "Customer marketplace", "Browse verified products and place orders."],
    ["/assets/furniture-hero.webp", "Vendor workspace", "Manage production, stock, and customer orders."],
    ["/assets/material-teak-log.webp", "Supplier network", "Keep material availability connected to production."],
  ];
  const faqs = [
    ["What is WoodVerse?", "WoodVerse is a connected platform for customers, furniture vendors, and material suppliers. Customers shop and track orders, vendors manage fulfillment and production, and suppliers support the material flow."],
    ["Can vendors manufacture out-of-stock products?", "Yes. When an order needs manufacturing, the vendor reviews and approves it before a production work order is created and tracked."],
    ["How are vendors and suppliers verified?", "They submit business and compliance documents. Admin reviews the application and either approves it or requests corrections before portal access is granted."],
    ["Can I track my order?", "Customers can follow order status, vendor approval, production tracking, shipment progress, and delivery from the customer workflow."],
    ["Which plans are available?", "The public marketplace is available to customers. Vendors and suppliers can start with the Starter plan and scale into Pro or Enterprise operations."],
  ];
  const scrollTo = (id) => {
    setMobileMenuOpen(false);
    document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });
  };
  const homeLinks = [
    ["Home", "#top"],
    ["Features", "#features"],
    ["About", "#about"],
    ["Services", "#services"],
    ["How It Works", "#how-it-works"],
    ["Pricing", "#pricing"],
    ["FAQ", "#faq"],
    ["Contact", "#contact"],
  ];

  return (
    <main className="overflow-hidden bg-paper text-ink dark:bg-slate-950 dark:text-brand-50">
      <nav className="sticky top-0 z-40 border-b border-line/50 bg-paper/90 backdrop-blur-sm dark:bg-slate-950/95 dark:border-line/30">
        <div className="page-shell flex h-16 items-center justify-between gap-4">
          <button onClick={() => scrollTo("#top")} className="flex items-center gap-3 text-left text-ink dark:text-brand-50" aria-label="WoodVerse home">
            <img src="/assets/woodverse-logo.webp" alt="WoodVerse" className="h-8 w-8 rounded-md object-cover" />
            <span className="font-medium text-lg">WoodVerse</span>
          </button>
          <div className={`${mobileMenuOpen ? "absolute left-4 right-4 top-16 grid rounded-xl border border-line bg-paper p-4 shadow-lg" : "hidden"} items-center gap-1 lg:static lg:flex lg:bg-transparent lg:p-0 lg:shadow-none`}>
            {homeLinks.map(([item, target]) => (
              <button
                key={item}
                onClick={() => target.startsWith("#") ? scrollTo(target) : navigate(target)}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-muted transition-colors hover:bg-line hover:text-ink dark:hover:bg-line/50 dark:hover:text-brand-50"
              >
                {item}
              </button>
            ))}
            <div className="mt-3 grid gap-2 border-t border-line pt-3 lg:ml-3 lg:mt-0 lg:flex lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
              <button onClick={() => navigate("/login")} className="rounded-lg px-4 py-2 text-sm font-medium text-muted hover:bg-line dark:hover:bg-line/50">Sign in</button>
              <button onClick={() => navigate("/login")} className="rounded-lg bg-brand-400 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-brand-300 transition-colors">Get started</button>
            </div>
          </div>
          <button onClick={() => setMobileMenuOpen((v) => !v)} className="grid h-10 w-10 place-items-center rounded-lg text-muted hover:bg-line lg:hidden" aria-label="Toggle navigation">
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <section id="top" className="relative isolate min-h-[640px] bg-slate-950 text-brand-50" aria-labelledby="hero-heading">
        <div className="absolute inset-0 -z-10 bg-cover bg-center" style={{ backgroundImage: "url('/assets/site-hero.webp')" }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
        <div className="page-shell grid min-h-[640px] items-center gap-12 py-16 lg:grid-cols-[1fr_520px]">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-brand-300">The connected woodcraft platform</p>
            <h1 id="hero-heading" className="mt-4 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Build better woodcraft, together.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-brand-300">
              WoodVerse connects customers, verified vendors, and material suppliers in one workflow — from first search to final delivery.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => navigate("/shop")} className="inline-flex h-11 items-center gap-2 rounded-md bg-brand-400 px-6 text-base font-medium text-slate-900 hover:bg-brand-300 transition-colors">
                Get started <ArrowRight className="h-5 w-5 shrink-0" />
              </button>
              <button onClick={() => scrollTo("#about")} className="inline-flex h-11 items-center gap-2 rounded-md border border-line bg-transparent px-6 text-base font-medium text-brand-50 hover:bg-line/50 transition-colors">
                <Play className="h-4 w-4 shrink-0" /> Learn more
              </button>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-[4/3] rounded-xl border border-line/30 bg-slate-900/50 shadow-2xl overflow-hidden backdrop-blur-sm">
              <div className="h-full flex items-center justify-center p-8">
                <div className="w-full max-w-md space-y-4">
                  <div className="flex items-center justify-between border-b border-line/30 px-2 py-2">
                    <span className="flex items-center gap-2 text-sm font-medium"><span className="h-2 w-2 rounded-full bg-brand-400" /> WoodVerse workspace</span>
                    <span className="text-xs font-medium text-brand-400">Live</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      ["Orders fulfilled", "2,400", "+18% vs last month"],
                      ["In production", "36", "On track"],
                      ["Verified suppliers", "42", "Active"],
                    ].map(([label, value, note]) => (
                      <div key={label} className="rounded-lg border border-line/30 bg-slate-900/50 p-3">
                        <p className="text-[11px] font-medium text-brand-400">{label}</p>
                        <p className="mt-1 text-2xl font-medium tabular-nums">{value}</p>
                        <p className="text-[11px] font-medium text-brand-400">{note}</p>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-[1.2fr_.8fr] gap-3">
                    <div className="rounded-lg border border-line/30 bg-slate-900/50 p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Fulfillment overview</span>
                        <BarChart3 className="h-4 w-4 text-brand-400" />
                      </div>
                      <div className="flex h-24 items-end gap-1.5">
                        {[42, 58, 49, 76, 64, 88, 72].map((height, index) => (
                          <div key={index} className="flex-1 rounded-t bg-brand-400/60" style={{ height: `${height}%`, opacity: index === 5 ? 1 : 0.5 }} />
                        ))}
                      </div>
                      <div className="flex justify-between text-[10px] font-medium text-brand-400/70 mt-2">
                        <span>Mon</span><span>Sun</span>
                      </div>
                    </div>
                    <div className="rounded-lg border border-line/30 bg-brand-400/10 p-3 text-brand-300">
                      <div className="flex items-center justify-between">
                        <div className="grid h-9 w-9 place-items-center rounded-lg bg-brand-400/20">
                          <PackageCheck className="h-5 w-5" />
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-medium tabular-nums">96.8%</p>
                          <p className="text-xs font-medium">On-time delivery</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <hr className="mx-auto w-full max-w-[1400px] border-t border-brand-400/20 my-12" aria-hidden="true" />

      <section id="categories" className="page-shell py-12" aria-labelledby="categories-heading">
        <SectionHeading id="categories-heading" title="Shop by room" subtitle="Start where your home needs it most." />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(({ title, subtitle, crop, image, href }) => (
            <button key={title} onClick={() => navigate(href)} className="group relative overflow-hidden rounded-xl border border-line/30 shadow-sm transition-colors hover:shadow-md">
              <div className="aspect-[4/3]">
                <CroppedImage crop={crop} src={image} label={title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-left text-brand-50">
                <h3 className="text-base font-medium">{title}</h3>
                <p className="text-sm text-brand-300/80">{subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <ProductSection
        id="featured"
        title="Featured woodcraft"
        subtitle="Hand-picked pieces from verified vendors, ready to order today."
        items={featuredProducts}
        addToCart={addToCart}
        columns="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      />
      <div className="page-shell -mt-4 pb-8 text-center">
        <button onClick={() => navigate("/shop")} className="inline-flex h-10 items-center gap-2 rounded-md border border-brand-400 px-5 font-medium text-brand-400 hover:bg-brand-400 hover:text-slate-900 transition-colors">
          View all products <ArrowRight className="h-4 w-4 shrink-0" />
        </button>
      </div>

      <hr className="mx-auto w-full max-w-[1400px] border-t border-brand-400/20 my-12" aria-hidden="true" />

      <section id="about" className="page-shell py-12 lg:py-16" aria-labelledby="about-heading">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <h2 id="about-heading" className="text-3xl font-bold leading-tight sm:text-4xl">
              A better way to move ideas from timber to home.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              We are building the operating layer for modern woodcraft. Customers discover honest products, vendors get the tools to fulfill and manufacture confidently, and suppliers know exactly where materials are needed.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button onClick={() => navigate("/shop")} className="inline-flex h-10 items-center gap-2 rounded-md bg-brand-400 px-5 font-medium text-slate-900 hover:bg-brand-300 transition-colors">
                Explore the marketplace <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
              <a href="#traditional-tools" className="font-medium text-brand-400 underline underline-offset-4">
                Explore traditional tools
              </a>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-xl border border-line/30 bg-paper p-5 shadow-sm dark:bg-slate-900/50">
              <Zap className="h-6 w-6 text-brand-400" />
              <h3 className="mt-3 text-lg font-medium">Mission</h3>
              <p className="mt-2 leading-relaxed text-muted">Make sustainable, locally crafted furniture easier to discover, produce, and deliver.</p>
            </article>
            <article className="rounded-xl border border-line/30 bg-brand-400/5 p-5 dark:bg-brand-400/10">
              <Users className="h-6 w-6 text-brand-400" />
              <h3 className="mt-3 text-lg font-medium">Vision</h3>
              <p className="mt-2 leading-relaxed text-muted">A transparent woodcraft ecosystem where every partner can grow with confidence.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="traditional-tools" className="page-shell py-12 border-y border-line/30 bg-brand-400/5 dark:bg-brand-400/10" aria-labelledby="traditional-tools-heading">
        <SectionHeading id="traditional-tools-heading" title="Traditional Sri Lankan Woodworking Tools" subtitle="Hand tools used to make doors, window frames, furniture, and carved pillars." />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {traditionalTools.map(([name, sinhala, romanization, description]) => (
            <li key={name} className="rounded-xl border border-line/30 bg-paper p-5 shadow-sm dark:bg-slate-900/50">
              <h3 className="text-lg font-medium">{name}</h3>
              <p className="mt-1 text-sm font-medium text-brand-400">
                <span lang="si">{sinhala}</span> ({romanization})
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{description}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          The carved timber pillars and brackets at Embekke Devalaya near Kandy show the detail of historic Sri Lankan woodcarving.
        </p>
      </section>

      <section id="services" className="page-shell py-12 border-y border-line/30 bg-paper dark:bg-slate-950/50" aria-labelledby="services-heading">
        <div className="page-shell">
          <SectionHeading id="services-heading" title="One platform for customers" subtitle="Browse woodcraft products, track orders, and move from discovery to delivery in one connected flow." />
          <div className="mt-8 grid gap-4">
            <article className="group grid gap-3 rounded-xl border border-line/30 bg-paper p-5 shadow-sm transition-shadow hover:shadow-md dark:bg-slate-900/50">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-brand-400/10 text-brand-400 transition-colors group-hover:bg-brand-400 group-hover:text-slate-900">
                <UserRound className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-medium">Customers</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">Discover verified furniture, place orders, and follow every step through production and delivery.</p>
              </div>
              <button onClick={() => navigate("/shop")} className="inline-flex h-9 w-fit items-center gap-2 rounded-md bg-brand-400 px-4 text-sm font-medium text-slate-900 hover:bg-brand-300 transition-colors">
                Browse marketplace <ArrowRight className="h-3 w-3 shrink-0" />
              </button>
            </article>
          </div>
        </div>
      </section>

      <section id="features" className="page-shell py-12 bg-brand-400/5 dark:bg-brand-400/10" aria-labelledby="features-heading">
        <div className="page-shell">
          <SectionHeading id="features-heading" title="Everything your operation needs" subtitle="One workspace for commerce, coordination, and growth." />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [ShoppingCart, "Customer marketplace", "Discover verified furniture, compare products, and order with confidence."],
              [Store, "Vendor operations", "Manage catalog, quotations, customer orders, and vendor approvals."],
              [Warehouse, "Supplier network", "Connect available timber and materials to real production demand."],
              [PackageCheck, "Order fulfillment", "Move every order from stock decision to shipment and delivery."],
              [Factory, "Production tracking", "Create work orders only when manufacturing is needed and approved."],
              [Shield, "Document verification", "Keep vendor and supplier registration documents in one review flow."],
              [BarChart3, "Business insights", "See sales, inventory, delivery, and supplier performance clearly."],
              [MessageSquare, "Real-time communication", "Keep customers, vendors, and suppliers aligned with live updates."],
            ].map(([Icon, title, detail]) => (
              <article key={title} className="group rounded-xl border border-line/30 bg-paper p-5 shadow-sm transition-shadow hover:shadow-md dark:bg-slate-900/50">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-brand-400/10 text-brand-400 transition-colors group-hover:bg-brand-400 group-hover:text-slate-900">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-base font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <hr className="mx-auto w-full max-w-[1400px] border-t border-brand-400/20 my-12" aria-hidden="true" />

      <section id="vendors" className="page-shell py-12" aria-labelledby="vendors-heading">
        <SectionHeading id="vendors-heading" title="Meet the makers" subtitle="Verified workshops behind every piece on WoodVerse." />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {vendors.map(({ initials, name, rating, description }) => (
            <article key={name} className="group rounded-xl border border-line/30 bg-paper p-5 shadow-sm transition-shadow hover:shadow-md dark:bg-slate-900/50">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-brand-400/10 text-brand-400 font-bold text-lg transition-colors group-hover:bg-brand-400 group-hover:text-slate-900">
                {initials}
              </div>
              <h3 className="mt-3 text-base font-medium">{name}</h3>
              <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-brand-400">
                <Star className="h-4 w-4 fill-current shrink-0" /> {rating}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{description}</p>
            </article>
          ))}
        </div>
        <div className="mt-8 text-center">
          <button onClick={() => navigate("/shop")} className="inline-flex h-10 items-center gap-2 rounded-md border border-brand-400 px-5 font-medium text-brand-400 hover:bg-brand-400 hover:text-slate-900 transition-colors">
            Shop from all vendors <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        </div>
      </section>

      <section id="how-it-works" className="page-shell py-12" aria-labelledby="how-it-works-heading">
        <SectionHeading id="how-it-works-heading" title="How WoodVerse works" subtitle="A simple flow that keeps every handoff visible." />
        <div className="mt-10 relative">
          <div className="hidden md:absolute left-[10%] right-[10%] top-[36px] h-px bg-brand-400/20" aria-hidden="true" />
          <div className="grid gap-6 md:grid-cols-4">
            {[
              [Search, "Discover", "Customers find the right product or material."],
              [ClipboardList, "Coordinate", "Vendors review stock and supplier availability."],
              [Factory, "Create", "Approved manufacturing work becomes production tracking."],
              [Truck, "Deliver", "Shipments move to the customer with clear status updates."],
            ].map(([Icon, title, detail], index) => (
              <article key={title} className="relative flex flex-col items-center text-center">
                <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-xl bg-paper border border-line/30 shadow-sm transition-shadow hover:shadow-md dark:bg-slate-900/50 dark:border-line/20">
                  <Icon className="h-6 w-6 text-brand-400" />
                </div>
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-brand-400 text-xs font-bold text-slate-900 ring-2 ring-paper dark:ring-slate-950">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-lg font-medium">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted max-w-xs">{detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="page-shell py-12 bg-slate-950 text-brand-50" aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">Platform statistics</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { value: 2400, suffix: "+", label: "Orders fulfilled", detail: "From first click to delivery", icon: PackageCheck },
            { value: 184, suffix: "", label: "Verified vendors", detail: "Crafting across Sri Lanka", icon: Store },
            { value: 42, suffix: "", label: "Material suppliers", detail: "Supporting production demand", icon: Warehouse },
            { value: 96.8, suffix: "%", label: "On-time delivery", detail: "Across active shipments", icon: Truck },
          ].map(({ value, suffix, label, detail, icon: Icon }) => (
            <article key={label} className="border-l-2 border-brand-400/30 pl-6">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-medium tabular-nums">{value.toLocaleString()}</span>
                <span className="text-3xl font-medium">{suffix}</span>
              </div>
              <h3 className="mt-1 font-medium">{label}</h3>
              <p className="mt-0.5 text-sm text-brand-300/70">{detail}</p>
            </article>
          ))}
        </div>
      </section>

      <hr className="mx-auto w-full max-w-[1400px] border-t border-brand-400/20 my-12" aria-hidden="true" />

      <section id="preview" className="page-shell py-12" aria-labelledby="preview-heading">
        <SectionHeading id="preview-heading" title="See the platform in action" subtitle="Purpose-built screens for every part of the woodcraft workflow." />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_.85fr]">
          <div className="relative overflow-hidden rounded-xl border border-line/30 bg-slate-950 p-3 shadow-lg dark:border-line/20">
            <img src={previewImages[activePreview][0]} alt={previewImages[activePreview][1]} className="h-[360px] w-full rounded-lg object-cover" />
          </div>
          <div className="grid gap-3">
            {previewImages.map(([image, title, detail], index) => (
              <button
                key={title}
                onClick={() => setActivePreview(index)}
                className={`grid grid-cols-[64px_minmax(0,1fr)] items-center gap-3 rounded-lg p-3 text-left transition-colors ${activePreview === index ? "bg-brand-400/10 dark:bg-brand-400/20" : "hover:bg-line/50 dark:hover:bg-line/30"}`}
                aria-current={activePreview === index ? "true" : "false"}
              >
                <img src={image} alt="" className="h-14 w-14 rounded-md object-cover" />
                <div>
                  <strong className="block font-medium">{title}</strong>
                  <small className="mt-0.5 block leading-relaxed text-sm text-muted">{detail}</small>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <TestimonialMarquee />

      <section id="pricing" className="page-shell py-12" aria-labelledby="pricing-heading">
        <SectionHeading id="pricing-heading" title="Plans that grow with your operation" subtitle="Start with the tools you need today and scale when you are ready." />
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {[
            ["Free", "LKR 0", "For exploring WoodVerse", ["Customer marketplace", "Order tracking", "Basic support"], false],
            ["Pro", "LKR 9,900/mo", "For growing vendors and suppliers", ["Everything in Free", "Production tracking", "Document verification", "Real-time collaboration"], true],
            ["Enterprise", "Custom", "For multi-site operations", ["Everything in Pro", "Advanced analytics", "Priority support", "Custom workflows"], false],
          ].map(([name, price, detail, points, featured]) => (
            <article key={name} className={`relative rounded-xl border p-5 shadow-sm ${featured ? "border-brand-400 bg-brand-400/5 shadow-md" : "border-line/30 bg-paper dark:bg-slate-900/50"}`}>
              {featured && (
                <span className="absolute -top-2 left-4 rounded-full bg-brand-400 px-2 py-0.5 text-[10px] font-medium text-slate-900">Recommended</span>
              )}
              <h3 className="text-lg font-medium">{name}</h3>
              <p className="mt-1 text-sm text-muted">{detail}</p>
              <p className="mt-3 text-2xl font-medium tabular-nums">{price}</p>
              <ul className="mt-4 grid gap-2" role="list">
                {points.map((point) => (
                  <li key={point} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-400" />
                    {point}
                  </li>
                ))}
              </ul>
              <button onClick={() => navigate("/login")} className="mt-6 w-full h-10 rounded-md font-medium transition-colors"
                {...(featured
                  ? { className: "mt-6 w-full h-10 rounded-md bg-brand-400 text-slate-900 hover:bg-brand-300 font-medium transition-colors" }
                  : { className: "mt-6 w-full h-10 rounded-md border border-brand-400 text-brand-400 hover:bg-brand-400 hover:text-slate-900 font-medium transition-colors" })}
              >
                {name === "Enterprise" ? "Contact sales" : "Get started"}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section id="faq" className="page-shell py-12 bg-brand-400/5 dark:bg-brand-400/10" aria-labelledby="faq-heading">
        <div className="page-shell grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 id="faq-heading" className="text-3xl font-bold leading-tight">Questions, answered clearly.</h2>
            <p className="mt-3 leading-relaxed text-muted">Still curious about how the connected workflow works? We keep the answers practical.</p>
          </div>
          <div className="grid gap-2">
            {faqs.map(([question, answer], index) => (
              <article key={question} className="rounded-lg border border-line/30 bg-paper dark:bg-slate-900/50">
                <button onClick={() => setOpenFaq(openFaq === index ? -1 : index)} className="flex min-h-12 w-full items-center justify-between gap-4 px-5 text-left font-medium" aria-expanded={openFaq === index}>
                  {question}
                  <ChevronRight className={`h-5 w-5 shrink-0 transition-transform text-muted ${openFaq === index ? "rotate-90" : ""}`} aria-hidden="true" />
                </button>
                {openFaq === index && (
                  <p className="border-t border-line/30 px-5 py-4 text-sm leading-relaxed text-muted">{answer}</p>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <hr className="mx-auto w-full max-w-[1400px] border-t border-brand-400/20 my-12" aria-hidden="true" />

      <section id="contact" className="page-shell py-12 lg:py-16" aria-labelledby="contact-heading">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 id="contact-heading" className="text-3xl font-bold leading-tight">Let's build a better woodcraft network.</h2>
            <p className="mt-3 leading-relaxed text-muted">Have a partnership question, need a vendor demo, or want help with your next order? Our team is ready to help.</p>
            <dl className="mt-8 grid gap-3 text-sm font-medium">
              <div className="flex items-center gap-3"><Mail className="h-5 w-5 text-brand-400 shrink-0" /><a href="mailto:hello@woodverse.example" className="text-muted hover:text-brand-400 transition-colors">hello@woodverse.example</a></div>
              <div className="flex items-center gap-3"><Phone className="h-5 w-5 text-brand-400 shrink-0" /><a href="tel:+94110000000" className="text-muted hover:text-brand-400 transition-colors">+94 11 000 0000</a></div>
              <div className="flex items-center gap-3"><MapPin className="h-5 w-5 text-brand-400 shrink-0" /><span className="text-muted">Colombo, Sri Lanka</span></div>
            </dl>
            <div className="mt-6 flex gap-3">
              <a href="https://instagram.com" aria-label="Instagram" className="grid h-9 w-9 place-items-center rounded-lg bg-line/50 text-brand-400 hover:bg-brand-400/10 transition-colors"><Instagram className="h-5 w-5" /></a>
              <a href="https://facebook.com" aria-label="Facebook" className="grid h-9 w-9 place-items-center rounded-lg bg-line/50 text-brand-400 hover:bg-brand-400/10 transition-colors"><Facebook className="h-5 w-5" /></a>
              <a href="https://linkedin.com" aria-label="LinkedIn" className="grid h-9 w-9 place-items-center rounded-lg bg-line/50 text-brand-400 hover:bg-brand-400/10 transition-colors"><Linkedin className="h-5 w-5" /></a>
            </div>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); setContactSent(true); }} className="rounded-xl border border-line/30 bg-paper p-5 shadow-sm dark:bg-slate-900/50 sm:p-8" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-medium">
                Name
                <input required className="h-10 rounded-md border border-line/30 bg-paper px-3 outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400 dark:bg-slate-900/50 dark:border-line/20" placeholder="Your name" />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">
                Email
                <input required type="email" className="h-10 rounded-md border border-line/30 bg-paper px-3 outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400 dark:bg-slate-900/50 dark:border-line/20" placeholder="you@company.com" />
              </label>
            </div>
            <label className="mt-4 grid gap-1.5 text-sm font-medium">
              I am a
              <select className="h-10 rounded-md border border-line/30 bg-paper px-3 outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400 dark:bg-slate-900/50 dark:border-line/20">
                <option>Customer</option>
                <option>Vendor</option>
                <option>Supplier</option>
                <option>Partner</option>
              </select>
            </label>
            <label className="mt-4 grid gap-1.5 text-sm font-medium">
              Message
              <textarea required rows={5} className="rounded-md border border-line/30 bg-paper px-3 py-2 outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400 dark:bg-slate-900/50 dark:border-line/20" placeholder="How can we help?" />
            </label>
            <button type="submit" className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-md bg-brand-400 px-5 font-medium text-slate-900 hover:bg-brand-300 transition-colors">
              {contactSent ? "Message sent" : "Send message"} <Send className="h-4 w-4 shrink-0" />
            </button>
          </form>
        </div>
      </section>

      <footer className="bg-slate-950 py-10 text-brand-50" role="contentinfo">
        <div className="page-shell grid gap-8 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <img src="/assets/woodverse-logo.webp" alt="WoodVerse" className="h-8 w-8 rounded-md" />
              <strong className="text-lg">WoodVerse</strong>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-brand-300/70">The connected platform for customers, vendors, and suppliers in woodcraft.</p>
          </div>
          {[
            ["Platform", "About", "Features", "Pricing", "Contact"],
            ["Legal", "Privacy policy", "Terms & conditions", "Cookie policy"],
          ].map(([title, ...links]) => (
            <div key={title}>
              <h3 className="font-medium text-brand-400">{title}</h3>
              <nav className="mt-3 grid gap-2 text-sm text-brand-300/70" aria-label={title}>
                {links.map((link) => (
                  <button key={link} onClick={() => { const target = `#${link.toLowerCase().replaceAll(" ", "-")}`; document.querySelector(target)?.scrollIntoView({ behavior: "smooth" }); }} className="text-left hover:text-brand-50 transition-colors">{link}</button>
                ))}
              </nav>
            </div>
          ))}
        </div>
        <div className="page-shell mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line/30 pt-6 text-xs text-brand-300/60">
          <p>© 2026 WoodVerse. All rights reserved.</p>
          <p>Made for sustainable Sri Lankan craftsmanship.</p>
        </div>
      </footer>

      <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="fixed bottom-6 right-6 z-30 grid h-10 w-10 place-items-center rounded-full bg-brand-400 text-slate-900 shadow-lg hover:bg-brand-300 transition-colors" aria-label="Scroll to top">
        <ArrowLeft className="h-5 w-5 rotate-90" />
      </button>
    </main>
  );
}

export function AnimatedStat({ value, suffix = "" }) {
  const [displayValue, setDisplayValue] = useState(0);
  const statRef = useRef(null);
  const hasStarted = useRef(false);

  useEffect(() => {
    const element = statRef.current;
    if (!element) return undefined;

    const finish = () => {
      if (hasStarted.current) return;
      hasStarted.current = true;
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || typeof IntersectionObserver === "undefined") {
        setDisplayValue(value);
        return;
      }

      const startTime = performance.now();
      const duration = 1200;
      const animate = (currentTime) => {
        const progress = Math.min((currentTime - startTime) / duration, 1);
        const easedProgress = 1 - (1 - progress) ** 3;
        setDisplayValue(value * easedProgress);
        if (progress < 1) window.requestAnimationFrame(animate);
      };
      window.requestAnimationFrame(animate);
    };

    if (typeof IntersectionObserver === "undefined") {
      finish();
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        finish();
        observer.disconnect();
      }
    }, { threshold: 0.35 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [value]);

  const formattedValue = Number.isInteger(value)
    ? Math.round(displayValue).toLocaleString()
    : displayValue.toFixed(1);

  return <strong ref={statRef} className="text-2xl font-medium tabular-nums text-brand-400">{formattedValue}{suffix}</strong>;
}

export function ProductSection({ id, title, subtitle, items, addToCart, columns = "grid-cols-3" }) {
  return (
    <section id={id} className="page-shell py-10" aria-labelledby={`${id}-heading`}>
      <SectionHeading id={`${id}-heading`} title={title} subtitle={subtitle} />
      <div className={`mt-8 grid gap-4 ${columns} max-lg:grid-cols-2 max-sm:grid-cols-1`}>
        {items.map((product) => <ProductCard key={product.id} product={product} onAdd={addToCart} />)}
      </div>
    </section>
  );
}