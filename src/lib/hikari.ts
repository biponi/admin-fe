/**
 * Hikari Spark design-language tokens (see "Hikari brand and version guide"
 * in biponi-express/docs). Mirrors the shape of ./claude.ts — literal
 * Tailwind class strings, never built dynamically, so the JIT scanner picks
 * them up from its src/** content globs.
 *
 * Contrast rule from the guide: Firefly yellow (#FFD23F) is readable as
 * text/icon color only on the Night (#12142B) surface — it is NOT readable
 * as small text/icon-glyph color on a light surface. So every token below
 * uses Firefly only as a SOLID fill behind a Night-ink glyph, never as the
 * glyph/text color itself on a light or variable background.
 */
export const hikariHex = {
  night: "#12142B", // base ink — the only glyph/text color on firefly fills
  paper: "#FFF8E7", // base cream (unused by the chat chrome itself — see plan)
  firefly: "#FFD23F", // Hikari Spark (v1) signature color — fill/accent ONLY
  fireflyHover: "#F5C530", // deeper firefly for hover on solid fills
} as const;

export const hikari = {
  /** Icon tile: solid firefly chip + Night-ink glyph (inherits via currentColor). */
  iconTile: "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFD23F] text-[#12142B]",
  /** Active-state chip for small toggle buttons — same solid-fill rule. */
  activeChip: "bg-[#FFD23F] text-[#12142B] hover:bg-[#FFD23F]/90",
  /** Heading-only font utility (Zen Maru Gothic), scoped via index.scss. */
  heading: "font-hikari-heading",
} as const;

export type HikariVersion = "spark" | "ember" | "lantern" | "prism" | "aurora" | "zenith";

/** The mascot version currently live in the product. Bump this when shipping
 * a new Hikari version — every mascot icon and title in the app follows. */
export const CURRENT_HIKARI_VERSION: HikariVersion = "spark";

/** Display names per version, kept in sync with the VERSIONS table in
 * hikariMascots.js (which stays dependency-free vanilla JS, so it isn't
 * statically importable here). */
export const HIKARI_VERSION_NAMES: Record<HikariVersion, string> = {
  spark: "Hikari Spark",
  ember: "Hikari Ember",
  lantern: "Hikari Lantern",
  prism: "Hikari Prism",
  aurora: "Hikari Aurora",
  zenith: "Hikari Zenith",
};

export type HikariOccasion = "christmas" | "new-year" | null;

/** Pure function of the date — nothing is stored, so the Christmas -> New
 * Year -> default transitions happen automatically every year with no
 * manual flip. */
export function getCurrentOccasion(date: Date = new Date()): HikariOccasion {
  // Anchor the Dec30->Jan2 window to the December it started in, so the
  // check is correct whether `date` falls in December or January.
  const decYear = date.getMonth() === 0 ? date.getFullYear() - 1 : date.getFullYear();
  const newYearStart = new Date(decYear, 11, 30, 10, 0, 0);
  const newYearEnd = new Date(decYear + 1, 0, 3, 0, 0, 0); // exclusive — through Jan 2
  if (date >= newYearStart && date < newYearEnd) return "new-year";

  const christmasStart = new Date(decYear, 11, 1, 0, 0, 0);
  if (date >= christmasStart && date < newYearStart) return "christmas";

  return null;
}

export const HIKARI_OCCASION_COPY: Record<Exclude<HikariOccasion, null>, { badge: string; welcome: string }> = {
  christmas: { badge: "🎄", welcome: "Season's greetings! Let's wrap up the year, one task at a time." },
  "new-year": { badge: "🎆", welcome: "Happy New Year! Fresh year, fresh ideas — what shall we tackle first?" },
};

/** "Hikari Spark 🎄" during an active occasion, plain name otherwise. */
export function getHikariTitle(occasion: HikariOccasion = getCurrentOccasion()): string {
  const name = HIKARI_VERSION_NAMES[CURRENT_HIKARI_VERSION];
  return occasion ? `${name} ${HIKARI_OCCASION_COPY[occasion].badge}` : name;
}
