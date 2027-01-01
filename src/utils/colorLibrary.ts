// The shop's color library: one color per name, shared by every product.
// Same rules as the backend (service/colors/colorName.js) and the storefront.

export type ColorKind = "solid" | "metallic" | "print";

export interface ColorSwatch {
  /** Normalized name: "WINE_RED" and "Wine-Red " are both "wine red" */
  key: string;
  /** Clean name shown to shoppers */
  label: string;
  family: string;
  kind: ColorKind;
  hexes: string[];
  /** "review": the name was unclear, so shoppers don't see this color yet */
  status: "ready" | "review";
  source?: "ai" | "manual";
}

export const MAX_HEXES = 5;
export const HEX_PATTERN = /^#[0-9a-f]{6}$/i;

/** Filter groups on the storefront */
export const COLOR_FAMILIES: { key: string; label: string }[] = [
  { key: "black", label: "Black" },
  { key: "white", label: "White" },
  { key: "cream", label: "Cream" },
  { key: "beige", label: "Beige" },
  { key: "brown", label: "Brown" },
  { key: "gold", label: "Gold" },
  { key: "silver", label: "Silver" },
  { key: "grey", label: "Grey" },
  { key: "red", label: "Red" },
  { key: "maroon", label: "Maroon" },
  { key: "pink", label: "Pink" },
  { key: "purple", label: "Purple" },
  { key: "blue", label: "Blue" },
  { key: "green", label: "Green" },
  { key: "yellow", label: "Yellow" },
  { key: "orange", label: "Orange" },
  { key: "multi", label: "Prints" },
  { key: "other", label: "Other" },
];

export const colorKey = (name?: string) =>
  (name || "").toLowerCase().replace(/[_\-\s]+/g, " ").trim();

/** Mix a "#rrggbb" color with white; 1 is all white */
const lighten = (hex: string, amount: number) => {
  const channels = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  return `rgb(${channels.map((c) => Math.round(c + (255 - c) * amount)).join(",")})`;
};

/** CSS background, drawn the same way as on the storefront */
export function swatchBackground({ kind, hexes }: Pick<ColorSwatch, "kind" | "hexes">) {
  const [first] = hexes;
  if (kind === "metallic") {
    return `linear-gradient(135deg,${lighten(first, 0.6)},${first} 55%,${lighten(first, 0.4)})`;
  }
  if (hexes.length > 1) {
    const share = 100 / hexes.length;
    const bands = hexes.map((hex, i) => `${hex} ${i * share}% ${(i + 1) * share}%`);
    return `linear-gradient(135deg,${bands.join(",")})`;
  }
  return first;
}

/** Number of typing mistakes between two words; swapped letters count as one */
function typoDistance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [
    i,
    ...Array<number>(b.length).fill(0),
  ]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

/** Saved colors that fit what is typed so far, best first */
export function suggestColors(typed: string, saved: Record<string, ColorSwatch>, limit = 6) {
  const query = colorKey(typed);
  if (!query) return [];
  const allowedTypos = query.length >= 7 ? 2 : query.length >= 4 ? 1 : 0;

  // Several spellings can share a clean name: offer each name once, and
  // prefer the entry that is spelled that way
  const byLabel = new Map<string, { swatch: ColorSwatch; rank: number }>();
  for (const swatch of Object.values(saved)) {
    if (swatch.status !== "ready") continue;
    const name = colorKey(swatch.label);
    let rank = -1;
    if (name.startsWith(query) || swatch.key.startsWith(query)) rank = 0;
    else if (name.includes(` ${query}`)) rank = 1;
    else if (allowedTypos && typoDistance(query, name) <= allowedTypos) rank = 2;
    if (rank < 0) continue;
    const existing = byLabel.get(name);
    if (!existing || (swatch.key === name && existing.swatch.key !== name)) {
      byLabel.set(name, { swatch, rank });
    }
  }
  return [...byLabel.values()]
    .sort((a, b) => a.rank - b.rank || a.swatch.label.localeCompare(b.swatch.label))
    .slice(0, limit)
    .map(({ swatch }) => swatch);
}
