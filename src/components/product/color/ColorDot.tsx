import React from "react";
import { cn } from "@/lib/utils";
import { ColorSwatch, swatchBackground } from "@/utils/colorLibrary";

interface ColorDotProps {
  swatch?: Pick<ColorSwatch, "kind" | "hexes">;
  loading?: boolean;
  className?: string;
}

/** Round color preview; a dashed ring means the color isn't known yet */
export const ColorDot: React.FC<ColorDotProps> = ({ swatch, loading, className }) => (
  <span
    aria-hidden
    className={cn(
      "inline-block h-4 w-4 shrink-0 rounded-full border",
      swatch
        ? "border-black/20 dark:border-white/30"
        : "border-dashed border-muted-foreground/60",
      loading && "animate-pulse bg-muted-foreground/30",
      className,
    )}
    style={swatch ? { background: swatchBackground(swatch) } : undefined}
  />
);
