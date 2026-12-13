const variants = {
  primary: "bg-[#1c614f] text-white shadow-sm hover:bg-[#164d40] active:scale-[0.99] dark:bg-[#206f5c] dark:hover:bg-[#1c614f]",
  secondary: "border border-slate-200/90 bg-white text-[#253243] shadow-[0_1px_3px_rgba(0,0,0,0.05)] hover:bg-[#f8fafc] hover:border-slate-300 active:scale-[0.99] dark:border-white/10 dark:bg-[#1c2823] dark:text-stone-100 dark:hover:bg-[#23332c]",
  pill: "bg-[#eceef1] text-[#253243] hover:bg-[#e2e5e9] active:scale-[0.99] dark:bg-[#192420] dark:text-stone-200 dark:hover:bg-[#202e29]",
  ghost: "bg-transparent text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-stone-300 dark:hover:bg-white/5 dark:hover:text-stone-100",
  danger: "border border-error/40 text-error hover:bg-error-light dark:hover:bg-error/10",
};

const sizes = {
  sm: "min-h-9 px-3.5 py-1.5 text-xs rounded-xl",
  md: "min-h-10 px-4 py-2 text-sm rounded-xl",
  lg: "min-h-12 px-6 py-2.5 text-base rounded-2xl",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-semibold tracking-tight transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-action/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
