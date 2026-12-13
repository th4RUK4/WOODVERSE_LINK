const variants = {
  plain: "border border-line bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900",
  muted: "border border-line bg-paper dark:border-slate-700 dark:bg-slate-800/50",
  interactive: "border border-line bg-white shadow-sm transition-shadow duration-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900",
};

export function Card({ variant = "plain", className = "", children, ...props }) {
  return (
    <article className={`rounded-xl ${variants[variant] || variants.plain} ${className}`} {...props}>
      {children}
    </article>
  );
}
