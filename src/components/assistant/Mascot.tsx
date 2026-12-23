import { useEffect } from "react";
import { CURRENT_HIKARI_VERSION, getCurrentOccasion, type HikariVersion, type HikariOccasion } from "../../lib/hikari";
// hikari-elements.d.ts is an ambient global declaration (declare global { ... })
// picked up automatically by TS's include globs — no runtime import needed,
// and importing a .d.ts-only file breaks the bundler (nothing to resolve).

export interface MascotProps {
  version?: HikariVersion;
  state?: "idle" | "listening" | "thinking" | "success" | "love" | "error";
  /** Seasonal accessory (Christmas hat, New Year hat, ...) — defaults to
   * whatever's currently in season, so it swaps automatically with no
   * call-site changes. */
  occasion?: HikariOccasion;
  size?: number;
  /** Decorative use (e.g. a repeated header icon) — pass "" to silence screen readers. */
  label?: string;
  className?: string;
}

interface HikariGlobal {
  announce: (opts: { version: string; features?: string[]; lastSeen?: string | null; onSeen?: (v: string) => void }) => Promise<boolean>;
  celebrate: (opts: { from?: string; to?: string; features?: string[]; button?: string }) => Promise<void>;
}

let loaded: Promise<unknown> | null = null;
/** Dynamically loads the vanilla hikari-mascots.js (registers the custom
 * elements + window.Hikari) — cached so repeated mounts don't re-import. */
export const ensureHikariLoaded = () => (loaded ??= import("../../lib/hikariMascots.js"));

/** Hikari mascot (Hota the firefly for v1/Spark) — see docs/Hikari brand and
 * version guide.md and the hikariMascots.js header comment for the full
 * version/state matrix. */
export function Mascot({
  version = CURRENT_HIKARI_VERSION,
  state = "idle",
  occasion = getCurrentOccasion(),
  size = 32,
  label,
  className,
}: MascotProps) {
  useEffect(() => {
    void ensureHikariLoaded();
  }, []);

  return (
    <hikari-mascot
      version={version}
      state={state}
      occasion={occasion ?? undefined}
      label={label}
      class={className}
      style={{ width: size, display: "inline-block", verticalAlign: "middle" }}
    />
  );
}

/** Ambient snow/confetti + tint behind an assistant panel during an active
 * occasion — renders nothing outside the Christmas/New Year windows, so
 * call sites can mount it unconditionally. The host container needs
 * `position:relative` (or similar) + `isolation:isolate` for the backdrop's
 * `inset:0;z-index:-1` to anchor correctly. */
export function SeasonalBackdrop() {
  const occasion = getCurrentOccasion();
  useEffect(() => {
    if (occasion) void ensureHikariLoaded();
  }, [occasion]);

  if (!occasion) return null;
  return <hikari-backdrop occasion={occasion} />;
}

/**
 * Records the current Hikari version as "seen" for this browser, and shows
 * the upgrade-celebration dialog automatically if the person's last-seen
 * version is older. Safe to call from multiple mount points (sessions sheet
 * + full page) — the library's own localStorage key dedupes, so whichever
 * surface the user opens first wins and the rest are no-ops.
 *
 * On the very first visit ever (no prior version recorded) this just saves
 * the baseline and resolves false — nothing to celebrate yet. The
 * celebration will fire automatically, with no further code changes, once a
 * second Hikari version ships and calls announce({version: "ember", ...}).
 */
export async function announceHikariVersion(features: string[]) {
  await ensureHikariLoaded();
  const hikari = (window as unknown as { Hikari?: HikariGlobal }).Hikari;
  if (!hikari) return false;
  return hikari.announce({ version: CURRENT_HIKARI_VERSION, features });
}
