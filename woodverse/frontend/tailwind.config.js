import { colors, semantic, spacing, radius, shadows, typography, breakpoints } from "./src/styles/design.js";

function statusScale(status) {
  return { DEFAULT: status.main, light: status.light, dark: status.dark };
}

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: colors.brand,
        forest: colors.forest,
        slate: colors.slate,
        paper: semantic.paper,
        wood: { DEFAULT: semantic.wood, hover: semantic.woodHover },
        action: { DEFAULT: semantic.action, hover: semantic.actionHover },
        ink: semantic.ink,
        muted: semantic.muted,
        line: semantic.line,
        primary: semantic.action,
        "primary-hover": semantic.actionHover,
        accent: semantic.wood,
        background: semantic.paper,
        surface: colors.slate[100],
        text: semantic.ink,
        "text-muted": semantic.muted,
        border: semantic.line,
        success: statusScale(colors.success),
        warning: statusScale(colors.warning),
        error: statusScale(colors.error),
        info: statusScale(colors.info),
      },
      spacing,
      borderRadius: radius,
      boxShadow: shadows,
      fontFamily: {
        sans: typography.fontSans,
      },
      fontSize: Object.fromEntries(
        Object.entries(typography.sizes).map(([key, [size, { lineHeight }]]) => [key, [size, { lineHeight }]])
      ),
      screens: breakpoints,
    },
  },
  plugins: [],
};