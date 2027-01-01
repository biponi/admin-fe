/**
 * Claude web design-language tokens (claude.ai aesthetic).
 *
 * Precedent: the aiSeo components already ship the cream/ink surfaces
 * (#FAF9F6 / #141413); this module codifies the idiom with the coral
 * #D97757 accent and exports reusable Tailwind class strings.
 * Keep all literal class strings here (never build them dynamically)
 * so Tailwind's JIT picks them up from its src/** content globs.
 *
 * Dark mode: `claudeHexDark` is a warm charcoal/cream-ink counterpart
 * (not the app's neutral-gray dark palette) so these pages keep their
 * cream/coral identity instead of looking like generic shadcn dark.
 * Every `claude.*` string below carries its own `dark:` pair, so the 31
 * consuming files get dark support automatically — no consumer changes.
 */
export const claudeHex = {
  surface: "#FAF9F6", // cream
  ink: "#141413", // warm near-black
  accent: "#D97757", // coral
  accentHover: "#C96442",
  accentDeep: "#B85A3D", // AA-safe coral for white text
  border: "#E8E4DC",
  borderStrong: "#D8D3C8",
  mutedInk: "#57554D", // secondary text
  faintInk: "#8A877D", // micro-labels
  hoverFill: "#F5F1EA",
} as const;

/**
 * Dark counterpart — full neutral black surfaces (same lightness steps as
 * the app's main `--background`/`--card`/`--border` tokens: 7% / 10% / 16%),
 * with only the coral accent itself keeping its hue. User explicitly
 * rejected a warm brown/charcoal surface here ("not dark orange, full
 * black") — same stance as the app-wide true-black palette decision.
 */
export const claudeHexDark = {
  surface: "#121212", // matches --background (0 0% 7%)
  card: "#1A1A1A", // matches --card (0 0% 10%)
  ink: "#FAFAFA",
  accent: "#E08A63", // brightened coral for sufficient contrast on dark
  accentHover: "#ED9B76",
  accentDeep: "#E08A63", // badges/outline text on dark need the brighter coral too
  border: "#292929", // matches --border (0 0% 16%)
  borderStrong: "#333333",
  mutedInk: "#A6A6A6", // secondary text, matches --muted-foreground (0 0% 65%)
  faintInk: "#808080", // micro-labels
  hoverFill: "#262626", // matches --secondary/muted (0 0% 15%)
} as const;

/** Sequential ramp for heatmaps (validated against cream surface). */
export const claudeRamp = ["#E09B77", "#D97757", "#AE5535", "#7E3A1F"] as const;
export const claudeRampEmpty = "#EDE4D6";

/** Sequential ramp for heatmaps on the dark surface. */
export const claudeRampDark = ["#7E3A1F", "#AE5535", "#D97757", "#E09B77"] as const;
export const claudeRampEmptyDark = "#332A20";

export const claude = {
  page: "bg-[#FAF9F6] text-[#141413] dark:bg-[#121212] dark:text-[#FAFAFA]",
  card: "bg-white border border-[#E8E4DC] rounded-xl dark:bg-[#1A1A1A] dark:border-[#292929]",
  panel: "bg-[#FAF9F6] border border-[#E8E4DC] rounded-lg dark:bg-[#121212] dark:border-[#292929]",
  cardHeader: "border-b border-[#E8E4DC] bg-[#FAF9F6] dark:border-[#292929] dark:bg-[#121212]",
  microLabel:
    "text-[10px] font-semibold uppercase tracking-wider text-[#8A877D] dark:text-[#808080]",
  body: "text-[13px] leading-relaxed text-[#141413] dark:text-[#FAFAFA]",
  secondary: "text-[13px] text-[#57554D] dark:text-[#A6A6A6]",
  title: "text-[15px] font-semibold tracking-tight text-[#141413] dark:text-[#FAFAFA]",
  iconTile:
    "flex h-8 w-8 items-center justify-center rounded-lg border border-[#D97757]/20 bg-[#D97757]/10 text-[#D97757] dark:border-[#E08A63]/30 dark:bg-[#E08A63]/15 dark:text-[#E08A63]",
  btnPrimary:
    "bg-[#D97757] hover:bg-[#C96442] text-white text-[13px] font-medium rounded-md dark:bg-[#E08A63] dark:hover:bg-[#ED9B76] dark:text-[#121212]",
  btnDeep:
    "bg-[#B85A3D] hover:bg-[#A34E34] text-white text-[13px] font-medium rounded-md dark:bg-[#E08A63] dark:hover:bg-[#ED9B76] dark:text-[#121212]",
  btnOutline:
    "border border-[#E8E4DC] bg-white text-[#141413] hover:bg-[#F5F1EA] text-[13px] rounded-md dark:border-[#292929] dark:bg-[#1A1A1A] dark:text-[#FAFAFA] dark:hover:bg-[#262626]",
  badge:
    "inline-flex items-center rounded-full border border-[#D97757]/30 bg-[#D97757]/10 px-2 py-0.5 text-[11px] font-medium text-[#9A4B2E] dark:border-[#E08A63]/30 dark:bg-[#E08A63]/15 dark:text-[#E08A63]",
  selectedRow:
    "bg-[#D97757]/[0.06] hover:bg-[#D97757]/[0.09] dark:bg-[#E08A63]/[0.12] dark:hover:bg-[#E08A63]/[0.18]",
  spinner:
    "h-6 w-6 animate-spin rounded-full border-2 border-[#E8E4DC] border-t-[#D97757] dark:border-[#292929] dark:border-t-[#E08A63]",
  input:
    "h-9 rounded-md border border-[#E8E4DC] bg-white text-[13px] text-[#141413] placeholder:text-[#8A877D] focus-visible:border-[#D97757] focus-visible:ring-[#D97757]/30 dark:border-[#292929] dark:bg-[#1A1A1A] dark:text-[#FAFAFA] dark:placeholder:text-[#808080] dark:focus-visible:border-[#E08A63] dark:focus-visible:ring-[#E08A63]/30",
  tooltip: "bg-[#141413] text-white text-xs rounded-md border border-white/10 shadow-none",
} as const;
