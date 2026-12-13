import { useMemo, useState } from "react";
import { ArrowLeft, Home, Filter, X, ChevronRight } from "lucide-react";
import { navigate, sortProducts } from "../../utils";
import { CroppedImage } from "../../components/CroppedImage";
import { Footer, SectionHeading } from "../../components/LayoutParts";
import { ProductCard } from "../../components/ProductCard";
import { categories, crop, vendors } from "../../data/catalog";

export function CatalogPage({ title, subtitle, items, addToCart }) {
  const [sort, setSort] = useState("featured");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedMaterials, setSelectedMaterials] = useState([]);

  const searchQuery = useMemo(() => {
    try {
      return new URLSearchParams(window.location.search).get("q") || "";
    } catch {
      return "";
    }
  }, []);

  const toggleCategory = (cat) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleMaterial = (mat) => {
    setSelectedMaterials((prev) =>
      prev.includes(mat) ? prev.filter((m) => m !== mat) : [...prev, mat]
    );
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedMaterials([]);
  };

  const filtered = useMemo(() => {
    return items.filter((product) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchesName = product.name?.toLowerCase().includes(q);
        const matchesVendor = product.vendor?.toLowerCase().includes(q);
        const matchesDesc = product.description?.toLowerCase().includes(q);
        const matchesTags = product.tags?.some((t) => t.toLowerCase().includes(q));
        if (!matchesName && !matchesVendor && !matchesDesc && !matchesTags) return false;
      }
      if (selectedCategories.length > 0) {
        const matchesCat = selectedCategories.some((cat) => {
          if (cat === "Wooden Gifts") return product.category === "gift";
          return product.room === cat || product.name?.toLowerCase().includes(cat.toLowerCase());
        });
        if (!matchesCat) return false;
      }
      if (selectedMaterials.length > 0) {
        const matchesMat = selectedMaterials.some((mat) => {
          const m = mat.toLowerCase();
          return (
            product.tags?.some((t) => t.toLowerCase().includes(m)) ||
            product.material?.toLowerCase().includes(m) ||
            product.name?.toLowerCase().includes(m)
          );
        });
        if (!matchesMat) return false;
      }
      return true;
    });
  }, [items, searchQuery, selectedCategories, selectedMaterials]);

  const sorted = useMemo(() => sortProducts(filtered, sort), [filtered, sort]);

  return (
    <>
      <CatalogHero title={title} subtitle={subtitle} eyebrow="Marketplace Catalog" />
      <section className="page-shell grid gap-8 pb-16 lg:grid-cols-[280px_minmax(0,1fr)] max-lg:grid-cols-1">
        <aside className={`lg:static lg:block hidden ${mobileFilterOpen ? "block" : ""}`}>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-6 max-lg:hidden">
              <h2 className="text-lg font-extrabold">Filters</h2>
            </div>
            <FilterPanel
              selectedFirst={selectedCategories}
              onToggleFirst={toggleCategory}
              selectedSecond={selectedMaterials}
              onToggleSecond={toggleMaterial}
              onClear={clearAllFilters}
            />
            <div className="lg:hidden">
              <button onClick={() => setMobileFilterOpen(false)} className="mt-4 w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">Close filters</button>
            </div>
          </div>
        </aside>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6 max-lg:mb-4">
            <CatalogToolbar title="All Collections" subtitle={`Showing ${sorted.length} curated products`} sort={sort} setSort={setSort} />
            <button onClick={() => setMobileFilterOpen(true)} className="lg:hidden inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"><Filter className="h-4 w-4" /> Filters</button>
          </div>

          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 max-sm:grid-cols-1">
            {categories.map((category) => (
              <button key={category.title} onClick={() => navigate(category.href)} className="category-strip-card">
                <CroppedImage crop={category.crop} src={category.image} label={category.title} />
                <span>{category.title.replace(" Tables", "")}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sorted.map((product) => <ProductCard key={product.id} product={product} onAdd={addToCart} />)}
          </div>

          {sorted.length === 0 && (
            <div className="mt-12 text-center py-16">
              <p className="text-slate-500 dark:text-slate-400">No products match your filters.</p>
              <button
                onClick={clearAllFilters}
                className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-forest px-4 font-bold text-white hover:bg-forest/90 transition-colors"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </>
  );
}

export function CategoryPage({ type, items: catalogItems = [], addToCart }) {
  const gift = type === "gift";
  const [sort, setSort] = useState("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedRooms, setSelectedRooms] = useState([]);
  const [selectedMaterials, setSelectedMaterials] = useState([]);
  const items = catalogItems.filter((item) => item.category === type);

  const toggleRoom = (room) => {
    setSelectedRooms((prev) =>
      prev.includes(room) ? prev.filter((r) => r !== room) : [...prev, room]
    );
  };

  const toggleMaterial = (mat) => {
    setSelectedMaterials((prev) =>
      prev.includes(mat) ? prev.filter((m) => m !== mat) : [...prev, mat]
    );
  };

  const clearAllFilters = () => {
    setSelectedRooms([]);
    setSelectedMaterials([]);
  };

  const filtered = useMemo(() => {
    return items.filter((product) => {
      if (selectedRooms.length > 0) {
        const matchesRoom = selectedRooms.some((room) =>
          product.room === room || product.name?.toLowerCase().includes(room.toLowerCase())
        );
        if (!matchesRoom) return false;
      }
      if (selectedMaterials.length > 0) {
        const matchesMat = selectedMaterials.some((mat) => {
          const m = mat.toLowerCase();
          return (
            product.tags?.some((t) => t.toLowerCase().includes(m)) ||
            product.material?.toLowerCase().includes(m) ||
            product.name?.toLowerCase().includes(m)
          );
        });
        if (!matchesMat) return false;
      }
      return true;
    });
  }, [items, selectedRooms, selectedMaterials]);

  const sorted = useMemo(() => sortProducts(filtered, sort), [filtered, sort]);
  const title = gift ? "Handcrafted Wooden Gifts for Every Occasion" : "Furniture for Dining, Rest, Living, and Work";
  const subtitle = gift
    ? "Discover carved boxes, desk accessories, keepsakes, and small decor made by Sri Lankan artisans."
    : "Explore durable teak, mahogany, walnut, and bamboo furniture from verified WoodVerse vendors.";

  return (
    <>
      <section className="page-shell grid grid-cols-[minmax(0,1fr)_minmax(280px,360px)] items-center gap-8 py-10 lg:gap-12 max-lg:grid-cols-1">
        <div className="min-w-0">
          <BackHome />
          <p className="eyebrow">{gift ? "Wooden Gift Collection" : "Sri Lankan Furniture"}</p>
          <h1 className="mt-2 max-w-3xl break-words text-4xl font-extrabold leading-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl break-words text-lg leading-relaxed text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>
        <div className="overflow-hidden rounded-[72px_72px_36px_36px] shadow-lg dark:shadow-dark">
          <div className="h-[clamp(260px,55vw,380px)]"><CroppedImage src={gift ? "/assets/site-hero.webp" : "/assets/furniture-hero.webp"} label={title} /></div>
        </div>
      </section>

      <section className="page-shell grid grid-cols-2 gap-3 pb-8 lg:grid-cols-4">
        {(gift ? ["Keepsakes", "Desk Gifts", "Home Decor", "Gift Sets"] : ["Dining", "Bedroom", "Living", "Workspace"]).map((label, index) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 dark:border-slate-700 dark:bg-slate-900">
            <span className="text-sm font-extrabold text-forest dark:text-emerald-200">{String(index + 1).padStart(2, "0")}</span>
            <h3 className="mt-2 break-words text-base font-semibold leading-snug sm:mt-3 sm:text-lg">{label}</h3>
            <p className="mt-1 break-words text-xs leading-snug text-slate-500 sm:text-sm dark:text-slate-400">{gift ? "Gift-ready artisan products" : "Room-ready wooden furniture"}</p>
          </div>
        ))}
      </section>

      <section className="page-shell grid gap-8 pb-16 lg:grid-cols-[280px_minmax(0,1fr)] max-lg:grid-cols-1">
        <button type="button" onClick={() => setMobileFiltersOpen((open) => !open)} aria-expanded={mobileFiltersOpen} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
          <Filter className="h-4 w-4" />
          {mobileFiltersOpen ? "Hide filters" : `Filters${selectedRooms.length + selectedMaterials.length ? ` (${selectedRooms.length + selectedMaterials.length})` : ""}`}
        </button>
        <aside className={`${mobileFiltersOpen ? "block" : "hidden"} lg:block`}>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <h2 className="mb-6 text-lg font-extrabold">Filters</h2>
            <FilterPanel
              title={gift ? "Gift Type" : "Room"}
              first={gift ? ["Keepsakes", "Desk Gifts", "Home Decor", "Gift Sets"] : ["Dining", "Bedroom", "Living", "Workspace"]}
              selectedFirst={selectedRooms}
              onToggleFirst={toggleRoom}
              secondTitle="Material"
              second={gift ? ["Jackwood", "Mahogany", "Teak Offcuts", "Bamboo"] : ["Solid Teak", "Mahogany", "Walnut", "Bamboo"]}
              selectedSecond={selectedMaterials}
              onToggleSecond={toggleMaterial}
              onClear={clearAllFilters}
            />
            <button type="button" onClick={() => setMobileFiltersOpen(false)} className="mt-4 min-h-11 w-full rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">Done</button>
          </div>
        </aside>
        <div>
          <CatalogToolbar title={gift ? "Wooden Gift Products" : "Furniture Collections"} subtitle={`Showing ${sorted.length} products`} sort={sort} setSort={setSort} />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sorted.map((product) => <ProductCard key={product.id} product={product} onAdd={addToCart} />)}
          </div>
          {sorted.length === 0 && (
            <div className="mt-12 text-center py-16">
              <p className="text-slate-500 dark:text-slate-400">No products match your filters.</p>
              <button
                onClick={clearAllFilters}
                className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-forest px-4 font-bold text-white hover:bg-forest/90 transition-colors"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </section>
      <VendorBand />
      <Footer />
    </>
  );
}

export function CatalogHero({ title, subtitle, eyebrow }) {
  return (
    <section className="page-shell grid grid-cols-[minmax(0,1fr)_minmax(280px,360px)] items-end gap-8 py-10 lg:gap-12 max-lg:grid-cols-1">
      <div className="min-w-0">
        <BackHome />
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 max-w-4xl break-words text-4xl font-extrabold leading-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl break-words text-lg leading-relaxed text-slate-500 dark:text-slate-400">{subtitle}</p>
      </div>
      <div className="grid grid-cols-3 gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <article className="text-center"><strong className="block text-3xl font-extrabold text-forest dark:text-emerald-200">128</strong><span className="block text-sm text-slate-500 dark:text-slate-400">listed items</span></article>
        <article className="text-center border-x border-slate-200 dark:border-slate-700"><strong className="block text-3xl font-extrabold text-forest dark:text-emerald-200">24</strong><span className="block text-sm text-slate-500 dark:text-slate-400">verified vendors</span></article>
        <article className="text-center"><strong className="block text-3xl font-extrabold text-forest dark:text-emerald-200">6</strong><span className="block text-sm text-slate-500 dark:text-slate-400">material families</span></article>
      </div>
    </section>
  );
}

export function BackHome() {
  return <button onClick={() => navigate("/")} className="mb-6 inline-flex items-center gap-2 font-semibold text-forest dark:text-emerald-200 hover:text-forest/80 transition-colors"><Home className="h-4 w-4 shrink-0" /> Home</button>;
}

function CatalogToolbar({ title, subtitle, sort, setSort }) {
  const options = [
    { value: "featured", label: "Featured" },
    { value: "newest", label: "Newest" },
    { value: "price-asc", label: "Price: Low to High" },
    { value: "price-desc", label: "Price: High to Low" },
    { value: "name-asc", label: "Name: A–Z" },
  ];
  return (
    <div className="flex flex-col gap-2 max-sm:items-stretch">
      <div>
        <h2 className="text-xl font-extrabold">{title}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
      </div>
      <select value={sort} onChange={(e) => setSort(e.target.value)} className="min-w-[200px] min-h-10 rounded-lg border border-slate-200 bg-white px-4 py-2 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-forest dark:focus:ring-forest/30">
        {options.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
      </select>
    </div>
  );
}

function FilterPanel({
  title = "Category",
  first = ["Dining Tables", "Beds & Bedroom", "Living", "Workspace", "Wooden Gifts"],
  selectedFirst = [],
  onToggleFirst,
  secondTitle = "Material",
  second = ["Solid Teak", "Mahogany", "Jackwood", "Bamboo"],
  selectedSecond = [],
  onToggleSecond,
  onClear,
}) {
  const hasActiveFilters = selectedFirst.length > 0 || selectedSecond.length > 0;
  return (
    <div className="grid gap-6">
      {hasActiveFilters && onClear && (
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-700">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {selectedFirst.length + selectedSecond.length} filter(s) active
          </span>
          <button
            onClick={onClear}
            className="text-xs font-bold text-forest dark:text-emerald-300 hover:underline"
          >
            Clear all
          </button>
        </div>
      )}
      <fieldset>
        <legend className="mb-3 text-sm font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">{title}</legend>
        <div className="grid gap-2">
          {first.map((label) => {
            const isChecked = selectedFirst.includes(label);
            return (
              <label key={label} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggleFirst?.(label)}
                  className="h-4 w-4 rounded border-slate-300 text-forest focus:ring-forest/20"
                />
                <span>{label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-3 text-sm font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">{secondTitle}</legend>
        <div className="grid gap-2">
          {second.map((label) => {
            const isChecked = selectedSecond.includes(label);
            return (
              <label key={label} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggleSecond?.(label)}
                  className="h-4 w-4 rounded border-slate-300 text-forest focus:ring-forest/20"
                />
                <span>{label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}

function VendorBand() {
  return (
    <section className="page-shell py-10">
      <SectionHeading title="Meet the makers" subtitle="Verified workshops behind every piece on WoodVerse." />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {vendors.map(({ initials, name, rating, description }) => (
          <article key={name} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-forest/10 text-xl font-extrabold text-forest transition-all duration-300 group-hover:bg-forest group-hover:text-white dark:bg-forest/20 dark:text-emerald-200">{initials}</span>
            <h3 className="mt-4 text-lg font-extrabold">{name}</h3>
            <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-500"><svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>{rating}</span>
            <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{description}</p>
          </article>
        ))}
      </div>
      <div className="mt-8 text-center">
        <button onClick={() => navigate("/shop")} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-forest px-6 font-extrabold text-forest hover:bg-forest/5 hover:text-forest/90 transition-colors dark:border-forest dark:hover:bg-forest/10 dark:text-emerald-200">
          Shop from all vendors <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
