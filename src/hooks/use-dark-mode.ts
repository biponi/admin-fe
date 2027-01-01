import { useSettings } from "../contexts/SettingsContext";
import { useMediaQuery } from "./useMediaQuery";

/** Resolves colorMode ("light"/"dark"/"system") to the actually-applied dark state. */
export function useIsDarkMode(): boolean {
  const { colorMode } = useSettings();
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
  return colorMode === "dark" || (colorMode === "system" && prefersDark);
}
