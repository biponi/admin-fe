import { create } from "zustand";
import { getColors, previewColor, saveColor } from "@/api/color";
import { ColorSwatch, colorKey } from "@/utils/colorLibrary";

type Lookup = ColorSwatch | "loading" | "failed";

interface ColorLibraryState {
  /** False until loaded, and when the backend has no color library yet */
  available: boolean;
  saved: Record<string, ColorSwatch>;
  /** AI answers for names that aren't saved yet */
  lookups: Record<string, Lookup>;
  load: () => Promise<void>;
  lookUp: (name: string) => Promise<void>;
  save: (data: Parameters<typeof saveColor>[0]) => Promise<string | null>;
}

const FRESH_FOR = 60 * 1000;
let loadedAt = 0;
let loading: Promise<void> | null = null;

// One store for the whole form, so ten variants with the same color make a
// single request
export const useColorLibraryStore = create<ColorLibraryState>((set, get) => ({
  available: false,
  saved: {},
  lookups: {},

  load: () => {
    if (loading) return loading;
    if (Date.now() - loadedAt < FRESH_FOR) return Promise.resolve();
    loading = getColors()
      .then(({ success, data }) => {
        // Also remembered after a failure, so it isn't retried by every field
        loadedAt = Date.now();
        if (!success || !Array.isArray(data)) return;
        set({
          available: true,
          saved: Object.fromEntries(data.map((swatch) => [swatch.key, swatch])),
        });
      })
      .finally(() => {
        loading = null;
      });
    return loading;
  },

  lookUp: async (name) => {
    const key = colorKey(name);
    const { available, saved, lookups } = get();
    const known = lookups[key];
    if (!available || !key || saved[key] || (known && known !== "failed")) return;
    const setLookup = (value: Lookup) =>
      set((state) => ({ lookups: { ...state.lookups, [key]: value } }));
    setLookup("loading");
    const { data } = await previewColor(key);
    setLookup(data || "failed");
  },

  save: async (data) => {
    const response = await saveColor(data);
    const swatch = response.data;
    if (!response.success || !swatch) {
      return response.error || "Could not save the color";
    }
    set((state) => ({ saved: { ...state.saved, [swatch.key]: swatch } }));
    return null;
  },
}));

/** The color of a name, and whether it is known, being looked up or unknown */
export function useColor(name?: string) {
  const key = colorKey(name);
  const saved = useColorLibraryStore((state) => state.saved[key]);
  const lookup = useColorLibraryStore((state) => state.lookups[key]);
  const swatch = saved || (typeof lookup === "object" ? lookup : undefined);
  return {
    swatch,
    isSaved: !!saved,
    isLoading: !saved && lookup === "loading",
    hasFailed: !saved && lookup === "failed",
  };
}
