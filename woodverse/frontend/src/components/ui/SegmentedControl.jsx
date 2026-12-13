import React from "react";

/**
 * SegmentedControl
 * Implements a modern iOS / macOS segmented pill toggle matching the uploaded reference UI.
 *
 * Visual spec:
 * - Container: rounded-2xl, bg-[#eceef1], border border-slate-200/70, p-1.5, shadow-inner
 * - Active pill: bg-white, text-[#253243], font-semibold, rounded-xl,
 *   shadow-[0_2px_5px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]
 * - Inactive pills: bg-transparent, text-[#5a6878], font-medium, hover:text-[#253243]
 */
export function SegmentedControl({
  options = [],
  value,
  onChange,
  className = "",
  size = "md",
  ariaLabel = "Options",
}) {
  const sizeClasses = {
    sm: "py-1.5 px-3 text-xs rounded-lg",
    md: "py-2 px-4 text-sm rounded-xl",
    lg: "py-2.5 px-6 text-base rounded-xl",
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1 rounded-2xl border border-slate-200/70 bg-[#eceef1] p-1.5 shadow-inner dark:border-white/10 dark:bg-[#192420] ${className}`}
    >
      {options.map((option) => {
        const optionValue = typeof option === "object" ? option.value : option;
        const optionLabel = typeof option === "object" ? option.label : option;
        const optionIcon = typeof option === "object" ? option.icon : null;
        const isActive = value === optionValue;

        return (
          <button
            key={optionValue}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(optionValue)}
            className={`relative font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#253243]/30 ${
              sizeClasses[size] || sizeClasses.md
            } ${
              isActive
                ? "bg-white text-[#253243] shadow-[0_2px_5px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#25352f] dark:text-emerald-100"
                : "bg-transparent text-[#5a6878] hover:text-[#253243] dark:text-stone-400 dark:hover:text-stone-100"
            }`}
          >
            {optionIcon && <span className="mr-1.5 inline-block">{optionIcon}</span>}
            {optionLabel}
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedControl;
