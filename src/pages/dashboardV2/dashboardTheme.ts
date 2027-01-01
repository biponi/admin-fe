import { useIsDarkMode } from "@/hooks/use-dark-mode";

/**
 * Scoped design tokens for the renovated dashboard (reference: src/assets/fgfg.webp).
 *
 * Dashboard-local palette, kept separate from the app's global theme tokens
 * (index.scss / tailwind.config.js) so app color themes don't leak in — but
 * it does have its own dark-mode counterpart (`DASHBOARD_THEME_DARK`, below)
 * for the same reason the rest of the app does: surfaces go full neutral
 * black, only the accent keeps its hue. Recharts consumers (which can't read
 * Tailwind `dark:` classes) must resolve the active palette at render time
 * via `useDashboardTheme()`, not by importing `DASHBOARD_THEME` directly.
 */

export const DASHBOARD_THEME = {
  /** Outer page background */
  pageBg: "#E8E8E6",
  /** Rounded main container */
  containerBg: "#F5F4F2",
  /** Stat/chart tiles */
  tileBg: "#EFEDEB",
  /** White sub-cards, pills, icon circles */
  white: "#FFFFFF",
  /** Orange-red accent (CTAs, chart fills, active states) */
  accent: "#E1573F",
  /** Accent tints (chart fills, badges, avatars) */
  accentTint1: "#F2A992",
  accentTint2: "#F7D9D2",
  /** Dark elements (primary pill buttons, active chips) */
  ink: "#111111",
  /** Primary text */
  text: "#1A1A1A",
  /** Secondary/label text */
  label: "#9A9A98",
} as const;

/** Dark-mode counterpart — neutral black surfaces at the same lightness
 * steps as the app's own dark tokens (--background 7%, --card 10%,
 * --muted-foreground 65%); only the accent keeps its hue, brightened for
 * contrast against a dark background. */
export const DASHBOARD_THEME_DARK = {
  pageBg: "#121212",
  containerBg: "#121212",
  tileBg: "#1A1A1A",
  white: "#1A1A1A",
  accent: "#F2785E",
  accentTint1: "#4A2C22",
  accentTint2: "#2E1912",
  ink: "#FAFAFA",
  text: "#FAFAFA",
  label: "#A6A6A6",
} as const;

/** Shared Tailwind class strings for the dashboard design language. */
export const tileClass = "bg-[#EFEDEB] dark:bg-[#1A1A1A] rounded-3xl";
export const pillClass = "bg-background rounded-full";
export const labelClass = "text-[#9A9A98] dark:text-[#A6A6A6] text-xs font-medium";
export const valueClass = "text-[#1A1A1A] dark:text-[#FAFAFA] font-bold tracking-tight";
export const iconCircleClass =
  "h-11 w-11 rounded-full bg-background flex items-center justify-center";
export const accentBadgeClass =
  "bg-[#F7D9D2] text-[#E1573F] dark:bg-[#2E1912] dark:text-[#F2785E] rounded-full";
export const inkPillClass =
  "bg-[#111111] text-white dark:bg-[#FAFAFA] dark:text-[#111111] rounded-full";

/** Resolves the active dashboard palette for Recharts consumers (SVG fill/
 * stroke/tick props can't read Tailwind `dark:` classes). */
export function useDashboardTheme() {
  const isDark = useIsDarkMode();
  return isDark ? DASHBOARD_THEME_DARK : DASHBOARD_THEME;
}
