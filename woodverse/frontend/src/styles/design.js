// WoodVerse Design Tokens — Minimal, clean, lots of whitespace
// Single source of truth for colors, spacing, radii, shadows, transitions

export const colors = {
  // Brand — warm wood tones
  brand: {
    50:  "#fdfaf6",
    100: "#f5ebe0",
    200: "#e8d3b9",
    300: "#d8b589",
    400: "#c9925d",  // primary amber/gold
    500: "#c08248",
    600: "#a86a36",
    700: "#8a522c",
    800: "#6f4226",
    900: "#5a3620",
    950: "#311d10",
  },
  // Forest — deep green for actions
  forest: {
    50:  "#f0f7f3",
    100: "#dceee3",
    200: "#b8dcc5",
    300: "#84c19a",
    400: "#4fa372",
    500: "#2e8655",  // primary forest
    600: "#1c614f",  // main action color
    700: "#164d40",
    800: "#133d34",
    900: "#11322a",
    950: "#0a1a15",
  },
  // Neutrals — clean slate
  slate: {
    50:  "#f8fafc",
    100: "#f1f5f9",
    200: "#e2e8f0",
    300: "#cbd5e1",
    400: "#94a3b8",
    500: "#64748b",
    600: "#475569",
    700: "#334155",
    800: "#1e293b",
    900: "#0f172a",
    950: "#020617",
  },
  // Status
  success:   { light: "#d1fae5", main: "#10b981", dark: "#065f46" },
  warning:   { light: "#fef3c7", main: "#f59e0b", dark: "#92400e" },
  error:     { light: "#fee2e2", main: "#ef4444", dark: "#991b1b" },
  info:      { light: "#dbeafe", main: "#3b82f6", dark: "#1e40af" },
};

export const spacing = {
  0: "0",
  1: "0.25rem",   // 4px
  2: "0.5rem",    // 8px
  3: "0.75rem",   // 12px
  4: "1rem",      // 16px
  5: "1.25rem",   // 20px
  6: "1.5rem",    // 24px
  8: "2rem",      // 32px
  10: "2.5rem",   // 40px
  12: "3rem",     // 48px
  16: "4rem",     // 64px
  20: "5rem",     // 80px
  24: "6rem",     // 96px
};

export const radius = {
  none: "0",
  sm: "0.375rem",    // 6px
  md: "0.5rem",      // 8px
  lg: "0.75rem",     // 12px
  xl: "1rem",        // 16px
  "2xl": "1.5rem",   // 24px
  full: "9999px",
};

export const semantic = {
  paper: colors.brand[50],
  wood: colors.brand[400],
  woodHover: colors.brand[500],
  action: colors.forest[600],
  actionHover: colors.forest[700],
  ink: colors.slate[900],
  muted: colors.slate[500],
  line: colors.brand[200],
};

export const shadows = {
  none: "none",
  xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
  soft: "0 1px 2px 0 rgb(49 29 16 / 0.06)",
  sm: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
  md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
  lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
  xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
  "2xl": "0 25px 50px -12px rgb(0 0 0 / 0.25)",
  inner: "inset 0 2px 4px 0 rgb(0 0 0 / 0.05)",
};

export const transitions = {
  fast: "150ms ease",
  normal: "200ms ease",
  slow: "300ms ease",
};

export const typography = {
  fontSans: "'Plus Jakarta Sans', Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  fontMono: "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace",
  sizes: {
    xs: ["0.75rem", { lineHeight: "1rem" }],
    sm: ["0.875rem", { lineHeight: "1.25rem" }],
    base: ["1rem", { lineHeight: "1.5rem" }],
    lg: ["1.125rem", { lineHeight: "1.75rem" }],
    xl: ["1.25rem", { lineHeight: "1.75rem" }],
    "2xl": ["1.5rem", { lineHeight: "2rem" }],
    "3xl": ["1.875rem", { lineHeight: "2.25rem" }],
    "4xl": ["2.25rem", { lineHeight: "2.5rem" }],
    "5xl": ["3rem", { lineHeight: "1" }],
    "6xl": ["3.75rem", { lineHeight: "1" }],
  },
  weights: {
    normal: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
    extrabold: "800",
  },
};

export const breakpoints = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
};

export const zIndex = {
  hide: -1,
  base: 0,
  dropdown: 1000,
  sticky: 1100,
  modal: 1300,
  popover: 1400,
  toast: 1500,
  tooltip: 1600,
};