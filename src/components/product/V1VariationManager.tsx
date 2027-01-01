import React from "react";
import { Input } from "../ui/input";
import { Layers, Trash2 } from "lucide-react";
import { IMetaEntry, IVariation } from "../../pages/product/interface";
import { VariantImageUploader } from "./VariantImageUploader";
import { ColorDot } from "./color/ColorDot";
import { ColorNameInput } from "./color/ColorNameInput";
import MetaEntriesEditor from "./MetaEntriesEditor";
import BulkVariantMetaPanel from "./BulkVariantMetaPanel";
import { useColor, useColorLibraryStore } from "@/store/colorLibraryStore";
import { cn } from "@/lib/utils";

interface V1VariationManagerProps {
  variations: IVariation[];
  variantImages: Record<string, (File | string)[]>;
  readonly?: boolean;
  showPrice?: boolean;
  showVariantName?: boolean;
  isSameUnitPrice?: boolean;
  gridColumns?: { sm: string; lg: string };
  onUpdateVariation: (
    index: number,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => void;
  onDeleteVariation: (index: number) => void;
  onVariantImagesChange: (variantId: string, images: (File | string)[]) => void;
  /** Show the per-variant meta (key-value) editor — create/edit forms only */
  showMeta?: boolean;
  onVariantMetaChange?: (index: number, meta: IMetaEntry[]) => void;
  /** Bulk meta panel (write meta for a size/color once, fan out to matches) */
  onBulkMetaApply?: (updated: IVariation[]) => void;
  productImages?: (File | string)[];
  imageGroups?: Array<{ id: string; attribute?: string; value?: string; images?: (File | string)[]; variantOverrides?: Array<{ variantId: string; images?: (File | string)[] }> }>;
}

/* ── tiny primitives ──────────────────────────────────────────── */
const Field = ({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) => (
  <div className='min-w-0 space-y-1.5'>
    <div className='flex items-baseline justify-between gap-2 text-xs'>
      <span className='font-medium text-foreground'>{label}</span>
      {hint && <span className='truncate text-muted-foreground'>{hint}</span>}
    </div>
    {children}
  </div>
);

const VariantSwatch = ({ color }: { color: string }) => {
  const available = useColorLibraryStore((state) => state.available);
  const { swatch, isLoading } = useColor(color);
  if (!available) return null;
  return <ColorDot swatch={swatch} loading={isLoading} className='h-6 w-6' />;
};

const fieldInput = "h-9 text-sm px-3 bg-background";

/* ── main component ───────────────────────────────────────────── */
const V1VariationManager: React.FC<V1VariationManagerProps> = ({
  variations,
  variantImages,
  readonly = false,
  showPrice = true,
  showVariantName = false,
  isSameUnitPrice = false,
  gridColumns = { sm: "2", lg: "3" },
  onUpdateVariation,
  onDeleteVariation,
  onVariantImagesChange,
  showMeta = false,
  onVariantMetaChange,
  onBulkMetaApply,
  productImages = [],
  imageGroups = [],
}) => {
  // Compute fallback images for a variant: group images (with override) or product images
  const getFallbackImages = (variation: IVariation): (File | string)[] => {
    if (variation.imageGroupId) {
      const group = imageGroups.find((g) => g.id === variation.imageGroupId);
      if (group) {
        const override = group.variantOverrides?.find((o) => o.variantId === variation.id);
        if (override?.images?.length) return override.images;
        if (group.images?.length) return group.images;
      }
    }
    return productImages;
 };

  if (!variations || variations.length === 0) {
    return (
      <div className='flex flex-col items-center justify-center gap-1 rounded-xl bg-muted/50 px-6 py-12 text-center'>
        <Layers className='mb-2 h-6 w-6 text-muted-foreground' />
        <p className='text-sm font-medium text-foreground'>No variants yet</p>
        <p className='text-sm text-muted-foreground'>
          Add them one at a time below, or switch to Simple to create every
          combination at once.
        </p>
      </div>
    );
  }

  return (
    <div className='space-y-4'>
      {/* Bulk meta — write once per size/color, apply to all matching variants */}
      {showMeta && onBulkMetaApply && (
        <BulkVariantMetaPanel variations={variations} onApply={onBulkMetaApply} />
      )}
      <div
        className={cn(
          "grid grid-cols-1 gap-4 md:grid-cols-2",
          gridColumns.lg === "3" ? "xl:grid-cols-3" : "xl:grid-cols-2",
        )}>
        {variations.map((variation: IVariation, index: number) => {
          const title = [variation.color, variation.size]
            .filter(Boolean)
            .join(" / ");
          return (
            <article
              key={variation.id || index}
              aria-label={title || `Variant ${index + 1}`}
              className='flex flex-col rounded-xl border border-border bg-background'>
              {/* What this variant is */}
              <div className='flex items-center gap-3 border-b border-border px-4 py-3'>
                <VariantSwatch color={variation.color || ""} />
                <div className='min-w-0 flex-1'>
                  <h4 className='truncate text-sm font-semibold text-foreground'>
                    {title || `Variant ${index + 1}`}
                  </h4>
                  <p className='truncate text-xs text-muted-foreground'>
                    {title ? variation.sku : "Set a color or a size"}
                  </p>
                </div>
                <button
                  type='button'
                  onClick={() => onDeleteVariation(index)}
                  aria-label={`Delete ${title || `variant ${index + 1}`}`}
                  title='Delete variant'
                  className='flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-red-950/30 dark:hover:text-red-400'>
                  <Trash2 className='h-4 w-4' />
                </button>
              </div>

              <div className='flex flex-1 flex-col gap-4 p-4'>
                {showVariantName && (
                  <Field label='Variant name'>
                    <Input
                      name='name'
                      type='text'
                      aria-label='Variant name'
                      value={variation.name || ""}
                      onChange={(e) => onUpdateVariation(index, e)}
                      className={fieldInput}
                      placeholder='Red, Large'
                    />
                  </Field>
                )}

                <div className='grid grid-cols-2 gap-3'>
                  <Field label='Color'>
                    <ColorNameInput
                      name='color'
                      aria-label='Color'
                      value={variation.color || ""}
                      onValueChange={(value) =>
                        onUpdateVariation(index, {
                          target: { name: "color", value },
                        } as React.ChangeEvent<HTMLInputElement>)
                      }
                      className={fieldInput}
                      placeholder='Red'
                    />
                  </Field>
                  <Field label='Size'>
                    <Input
                      name='size'
                      type='text'
                      aria-label='Size'
                      value={variation.size}
                      onChange={(e) => onUpdateVariation(index, e)}
                      className={fieldInput}
                      placeholder='XL'
                    />
                  </Field>
                  <Field label='Stock' hint={readonly ? "Read-only" : undefined}>
                    {readonly ? (
                      <div className='flex h-9 items-center rounded-md bg-muted px-3 text-sm tabular-nums text-foreground'>
                        {variation.quantity} units
                      </div>
                    ) : (
                      <Input
                        name='quantity'
                        type='number'
                        min='0'
                        aria-label='Stock'
                        value={variation.quantity}
                        onChange={(e) => onUpdateVariation(index, e)}
                        className={cn(fieldInput, "tabular-nums")}
                        placeholder='0'
                      />
                    )}
                  </Field>
                  {showPrice && (
                    <Field
                      label='Price'
                      hint={isSameUnitPrice ? "Same for all" : undefined}>
                      <Input
                        name='unitPrice'
                        type='number'
                        min='0'
                        step='0.01'
                        aria-label='Price'
                        value={variation.unitPrice}
                        onChange={(e) => onUpdateVariation(index, e)}
                        disabled={isSameUnitPrice}
                        className={cn(
                          fieldInput,
                          "tabular-nums",
                          isSameUnitPrice && "cursor-not-allowed bg-muted",
                        )}
                        placeholder='0.00'
                      />
                    </Field>
                  )}
                </div>

                <VariantImageUploader
                  variantId={variation.id}
                  variantName={
                    `${variation.color || ""} ${variation.size || ""}`.trim() ||
                    (showVariantName && variation.name) ||
                    `Variant ${index + 1}`
                  }
                  images={variantImages[variation.id] || []}
                  onImagesChange={onVariantImagesChange}
                  fallbackImages={getFallbackImages(variation)}
                />

                {/* Per-variant meta data (admin search only) */}
                {showMeta && onVariantMetaChange && (
                  <div className='mt-auto space-y-2 border-t border-border pt-4'>
                    <Field label='Meta data' hint='Admin search only'>
                      <MetaEntriesEditor
                        value={variation.meta || []}
                        onChange={(meta) => onVariantMetaChange(index, meta)}
                        compact
                        addLabel='Add meta'
                      />
                    </Field>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default V1VariationManager;
