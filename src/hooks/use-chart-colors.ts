import { useMemo } from "react";
import { useIsDarkMode } from "./use-dark-mode";
import {
  claudeChartTheme,
  claudeChartThemeDark,
  statusColors,
  statusColorsDark,
} from "../lib/claudeChart";
import { claudeHex, claudeHexDark, claudeRamp, claudeRampDark, claudeRampEmpty, claudeRampEmptyDark } from "../lib/claude";

/**
 * Resolves the cream/coral claude.ts chart chrome and status colors for the
 * current color mode. Chart.js renders to canvas, so it can't pick up the
 * `dark:` Tailwind variants `claude.*` strings use elsewhere — consumers
 * that pass colors into ChartJS options/data must read them from here
 * instead of importing the static light-mode objects directly.
 */
export function useChartColors() {
  const isDark = useIsDarkMode();

  return useMemo(
    () => ({
      isDark,
      hex: isDark ? claudeHexDark : claudeHex,
      theme: isDark ? claudeChartThemeDark : claudeChartTheme,
      statusColors: isDark ? statusColorsDark : statusColors,
      ramp: isDark ? claudeRampDark : claudeRamp,
      rampEmpty: isDark ? claudeRampEmptyDark : claudeRampEmpty,
    }),
    [isDark],
  );
}
