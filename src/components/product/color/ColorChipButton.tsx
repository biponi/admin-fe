import React from "react";
import { useColor, useColorLibraryStore } from "@/store/colorLibraryStore";
import { ColorDot } from "./ColorDot";
import { ColorEditor } from "./ColorEditor";

/** Color name with its color; click to correct it */
export const ColorChipButton: React.FC<{ name: string }> = ({ name }) => {
  const available = useColorLibraryStore((state) => state.available);
  const { swatch, isLoading } = useColor(name);
  if (!available) return <>{name}</>;

  const needsColor = !isLoading && swatch?.status !== "ready";
  return (
    <ColorEditor name={name}>
      <button
        type='button'
        title={needsColor ? "Set this color" : "Change this color"}
        className='inline-flex items-center gap-1.5 enabled:hover:underline'>
        <ColorDot swatch={swatch} loading={isLoading} />
        {name}
        {needsColor && (
          <span className='text-[11px] text-amber-700 dark:text-amber-400'>needs a color</span>
        )}
      </button>
    </ColorEditor>
  );
};
