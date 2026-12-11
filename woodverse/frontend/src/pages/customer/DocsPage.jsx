const roles = [
  {
    title: "Customers",
    description: "Browse furniture, wooden gifts, and timber products from Sri Lankan vendors. Check product details and availability, then sign in to complete checkout and review your orders.",
  },
  {
    title: "Vendors",
    description: "List products, prepare quotations, and manage customer orders. Use the vendor workspace to track inventory, production, and shipments.",
  },
  {
    title: "Suppliers",
    description: "Manage material listings, review purchase orders from vendors, and coordinate shipments.",
  },
  {
    title: "Administrators",
    description: "Review vendor and supplier applications and manage marketplace users, products, orders, and payments.",
  },
];

export function DocsPage() {
  return (
    <main className="min-h-[calc(100svh-3.5rem)] bg-[#f7f8f5] text-[#17231f] dark:bg-[#101714] dark:text-stone-100">
      <div className="page-shell py-12 sm:py-20">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">About WoodVerse</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-stone-300">
          WoodVerse is a Sri Lankan woodcraft marketplace and operations platform. It connects shoppers with furniture makers and material suppliers, and helps those businesses manage the work behind each order, from sourcing timber to arranging delivery.
        </p>

        <section className="mt-12" aria-labelledby="woodverse-roles">
          <h2 id="woodverse-roles" className="text-2xl font-extrabold">Who uses WoodVerse?</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {roles.map(({ title, description }) => (
              <article key={title} className="rounded-xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#1b2521]">
                <h3 className="text-lg font-extrabold">{title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600 dark:text-stone-300">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-12 max-w-2xl" aria-labelledby="woodverse-orders">
          <h2 id="woodverse-orders" className="text-2xl font-extrabold">How an order works</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 leading-relaxed text-slate-600 dark:text-stone-300">
            <li>A customer chooses a product and enters delivery and payment details at checkout.</li>
            <li>The vendor reviews the order and checks available stock. If the item needs to be made, the vendor can track it through production.</li>
            <li>When the item is ready, the vendor coordinates shipment and delivery. Customers can review order updates from their account.</li>
          </ol>
        </section>

        <a
          href="https://github.com/th4RUK4/WOODVERSE_LINK/tree/main/woodverse/docs"
          className="mt-10 inline-block font-semibold text-forest underline underline-offset-4 dark:text-emerald-200"
        >
          Read the project documentation on GitHub
        </a>
      </div>
    </main>
  );
}
