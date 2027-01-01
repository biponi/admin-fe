import React, { useState, useEffect } from "react";
import { Input } from "../ui/input";
import { Plus, X } from "lucide-react";
import { IVariation } from "../../pages/product/interface";
import BulkVariantMetaPanel from "./BulkVariantMetaPanel";
import { ColorChipButton } from "./color/ColorChipButton";
import { useColorLibraryStore } from "@/store/colorLibraryStore";
import { ColorNameInput } from "./color/ColorNameInput";

interface V2SimpleVariationManagerProps {
  formData: any;
  updateFormData: (data: any) => void;
  isSameUnitPrice: boolean;
  mode: "create" | "edit";
}

/* ─── primitives ────────────────────────────────────────────────── */

const addButton =
  "inline-flex h-10 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-40";

const OptionTag = ({
  children,
  removeLabel,
  onRemove,
}: {
  children: React.ReactNode;
  removeLabel: string;
  onRemove: () => void;
}) => (
  <span className='inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-background pl-2.5 pr-1 text-sm text-foreground'>
    {children}
    <button
      type='button'
      onClick={onRemove}
      aria-label={removeLabel}
      className='flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-red-950/30 dark:hover:text-red-400'>
      <X className='h-3.5 w-3.5' />
    </button>
  </span>
);

const uniqueInOrder = (values: string[]) => Array.from(new Set(values));

const optionsInUse = (
  variations: IVariation[] | undefined,
  attribute: "color" | "size",
) => uniqueInOrder((variations || []).map((v) => v[attribute]).filter(Boolean));

/* ─── main component ─────────────────────────────────────────────── */

const V2SimpleVariationManager: React.FC<V2SimpleVariationManagerProps> = ({
  formData,
  updateFormData,
  isSameUnitPrice,
  mode,
}) => {
  // Start from the variants that already exist (this tab unmounts when hidden)
  const [v2Colors, setV2Colors] = useState<string[]>(() =>
    optionsInUse(formData.variation, "color"),
  );
  const [v2Sizes, setV2Sizes] = useState<string[]>(() =>
    optionsInUse(formData.variation, "size"),
  );
  const [newColor, setNewColor] = useState("");
  const [newSize, setNewSize] = useState("");

  // Initialize colors and sizes from existing variations (for edit mode)
  useEffect(() => {
    if (
      mode === "edit" &&
      formData.variation &&
      formData.variation.length > 0
    ) {
      // Extract unique colors
      const colorsSet = new Set<string>();
      const sizesSet = new Set<string>();

      formData.variation.forEach((v: IVariation) => {
        if (v.color) colorsSet.add(v.color);
        if (v.size) sizesSet.add(v.size);
      });

      setV2Colors(Array.from(colorsSet));
      setV2Sizes(Array.from(sizesSet));
    }
  }, [mode, formData.variation]);

  const addColor = () => {
    if (newColor.trim() && !v2Colors.includes(newColor.trim())) {
      const newColors = [...v2Colors, newColor.trim()];
      setV2Colors(newColors);
      setNewColor("");
      generateV2Variations(newColors, v2Sizes);
    }
  };

  const addSize = () => {
    if (newSize.trim() && !v2Sizes.includes(newSize.trim())) {
      const newSizes = [...v2Sizes, newSize.trim()];
      setV2Sizes(newSizes);
      setNewSize("");
      generateV2Variations(v2Colors, newSizes);
    }
  };

  const removeColor = (colorToRemove: string) => {
    const newColors = v2Colors.filter((color) => color !== colorToRemove);
    setV2Colors(newColors);
    generateV2Variations(
      newColors,
      v2Sizes,
      (v) => v.color === colorToRemove,
    );
  };

  const removeSize = (sizeToRemove: string) => {
    const newSizes = v2Sizes.filter((size) => size !== sizeToRemove);
    setV2Sizes(newSizes);
    generateV2Variations(v2Colors, newSizes, (v) => v.size === sizeToRemove);
  };

  // Creates the missing color/size combinations. Existing variants are only
  // dropped when `isRemoved` says so.
  const generateV2Variations = (
    colors: string[],
    sizes: string[],
    isRemoved: (variation: IVariation) => boolean = () => false,
  ) => {
    // Create a map of existing variations for quick lookup
    const existingVariationsMap = new Map<string, IVariation>();
    formData.variation?.forEach((v: IVariation) => {
      const key = `${v.color}-${v.size}`;
      existingVariationsMap.set(key, v);
    });

    // Find the maximum existing ID to avoid conflicts
    let maxId = -1;
    formData.variation?.forEach((v: IVariation) => {
      const variationId = parseInt(v.id);
      if (!isNaN(variationId) && variationId > maxId) {
        maxId = variationId;
      }
    });

    const newVariations: IVariation[] = [];
    const placed = new Set<IVariation>();
    let id = maxId + 1; // Start from maxId + 1 to ensure unique IDs

    for (const color of colors) {
      for (const size of sizes) {
        const key = `${color}-${size}`;
        const existing = existingVariationsMap.get(key);

        if (existing) {
          // Preserve existing variation data
          placed.add(existing);
          newVariations.push({
            ...existing,
            id: existing.id,
            color,
            size,
            name: existing.name || `${color} - ${size}`,
            title: existing.title || `${color} ${size}`,
          });
        } else {
          // Create new variation with defaults
          newVariations.push({
            id: id.toString(),
            size,
            color,
            name: `${color} - ${size}`,
            title: `${color} ${size}`,
            sku: `${formData.sku}-${id}`,
            quantity: 0,
            unitPrice: isSameUnitPrice ? formData.unitPrice : 0,
          });
          id++;
        }
      }
    }

    // Variants outside the grid, like ones with only a color or only a size
    formData.variation?.forEach((v: IVariation) => {
      if (!placed.has(v) && !isRemoved(v)) newVariations.push(v);
    });

    updateFormData({
      ...formData,
      variation: newVariations,
      quantity: newVariations.reduce(
        (sum, variant) => sum + (Number(variant.quantity) || 0),
        0,
      ),
    });
  };

  const updateVariationData = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const { name, value } = e.target;
    const updatedVariations = [...formData.variation];
    updatedVariations[index] = {
      ...updatedVariations[index],
      [name]:
        name === "quantity" || name === "unitPrice"
          ? parseFloat(value) || 0
          : value,
    };

    updateFormData({
      ...formData,
      variation: updatedVariations,
      quantity: updatedVariations.reduce(
        (sum, variant) => sum + (Number(variant.quantity) || 0),
        0,
      ),
    });
  };

  /* ── render ── */

  // The color field reserves a status line; keeps both tag rows level
  const hasColorStatus = useColorLibraryStore((state) => state.available);
  const variations: IVariation[] = formData.variation || [];
  // The grid is read from the variants themselves, so ones made in Advanced
  // (including those with only a color or only a size) still show up
  const rowColors = uniqueInOrder(variations.map((v) => v.color || ""));
  const columnSizes = uniqueInOrder(variations.map((v) => v.size || ""));
  const stockOf = (items: IVariation[]) =>
    items.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0);

  const missingOption =
    v2Colors.length > 0 && v2Sizes.length === 0
      ? "Add at least one size to create the variants."
      : v2Sizes.length > 0 && v2Colors.length === 0
        ? "Add at least one color to create the variants."
        : v2Colors.length === 0 && variations.length === 0
          ? "Add a color and a size to create your first variant."
          : null;

  const renderCell = (variation: IVariation, index: number) => {
    const name = variation.name || `${variation.color} ${variation.size}`;
    return (
      <div key={variation.id || index} className='space-y-1.5'>
        {mode === "create" ? (
          <>
            <Input
              name='quantity'
              type='number'
              min='0'
              aria-label={`Stock for ${name}`}
              value={variation.quantity}
              onChange={(e) => updateVariationData(index, e)}
              className='h-9 px-2.5 text-sm tabular-nums'
              placeholder='0'
            />
            {!isSameUnitPrice && (
              <div className='relative'>
                <span
                  aria-hidden
                  className='pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground'>
                  ৳
                </span>
                <Input
                  name='unitPrice'
                  type='number'
                  min='0'
                  step='0.01'
                  aria-label={`Price for ${name}`}
                  value={variation.unitPrice}
                  onChange={(e) => updateVariationData(index, e)}
                  className='h-9 pl-7 pr-2 text-sm tabular-nums'
                  placeholder='0.00'
                />
              </div>
            )}
          </>
        ) : (
          <p className='flex h-9 items-center text-sm font-medium tabular-nums text-foreground'>
            {variation.quantity}
          </p>
        )}
        <p
          className='max-w-[9rem] truncate text-[11px] text-muted-foreground'
          title={variation.sku}>
          {variation.sku}
        </p>
        {/* Applied meta — read-only (full editing lives in the Advanced tab
            and the bulk panel) */}
        {variation.meta && variation.meta.length > 0 && (
          <ul className='max-w-[9rem] space-y-0.5 text-[11px] text-muted-foreground'>
            {variation.meta.map((m, i) => (
              <li key={i} className='truncate' title={`${m.key}: ${m.value}`}>
                {m.key}: {m.value}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  return (
    <div className='space-y-6'>
      {/* Colors + Sizes */}
      <div className='grid gap-6 md:grid-cols-2'>
        <section className='space-y-3'>
          <h4 className='text-sm font-semibold text-foreground'>Colors</h4>
          <div className='flex items-start gap-2'>
            <ColorNameInput
              aria-label='Color name'
              placeholder='Type a color, like Navy'
              value={newColor}
              onValueChange={setNewColor}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addColor();
                }
              }}
              wrapperClassName='flex-1'
              className='h-10 text-sm'
            />
            <button
              type='button'
              onClick={addColor}
              disabled={!newColor.trim() || v2Colors.includes(newColor.trim())}
              className={addButton}>
              <Plus className='h-4 w-4' />
              Add color
            </button>
          </div>
          {v2Colors.length > 0 && (
            <div className='flex flex-wrap gap-2'>
              {v2Colors.map((color) => (
                <OptionTag
                  key={color}
                  removeLabel={`Remove ${color}`}
                  onRemove={() => removeColor(color)}>
                  <ColorChipButton name={color} />
                </OptionTag>
              ))}
            </div>
          )}
        </section>

        <section className='space-y-3'>
          <h4 className='text-sm font-semibold text-foreground'>Sizes</h4>
          <div className='flex items-start gap-2'>
            <Input
              aria-label='Size'
              placeholder='Type a size, like XL'
              value={newSize}
              onChange={(e) => setNewSize(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSize();
                }
              }}
              className='h-10 flex-1 text-sm'
            />
            <button
              type='button'
              onClick={addSize}
              disabled={!newSize.trim() || v2Sizes.includes(newSize.trim())}
              className={addButton}>
              <Plus className='h-4 w-4' />
              Add size
            </button>
          </div>
          {v2Sizes.length > 0 && (
            <div
              className={`flex flex-wrap gap-2 ${hasColorStatus ? "md:pt-[19px]" : ""}`}>
              {v2Sizes.map((size) => (
                <OptionTag
                  key={size}
                  removeLabel={`Remove ${size}`}
                  onRemove={() => removeSize(size)}>
                  {size}
                </OptionTag>
              ))}
            </div>
          )}
        </section>
      </div>

      {missingOption && (
        <p className='rounded-lg bg-muted/60 px-4 py-3 text-sm text-muted-foreground'>
          {missingOption}
        </p>
      )}

      {/* Stock grid: colors down, sizes across */}
      {variations.length > 0 && (
        <section className='space-y-4'>
          <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1'>
            <h4 className='text-sm font-semibold text-foreground'>
              {mode === "create"
                ? isSameUnitPrice
                  ? "Stock for each variant"
                  : "Stock and price for each variant"
                : "Stock by variant (read-only)"}
            </h4>
            <p className='text-sm tabular-nums text-muted-foreground'>
              {variations.length}{" "}
              {variations.length === 1 ? "variant" : "variants"},{" "}
              {stockOf(variations)} units
            </p>
          </div>

          <div className='overflow-x-auto rounded-xl border border-border'>
            <table className='w-full border-collapse text-left'>
              <thead>
                <tr className='bg-muted'>
                  <th
                    scope='col'
                    className='sticky left-0 z-10 min-w-[7.5rem] bg-muted px-4 py-3 text-xs font-medium text-muted-foreground'>
                    Color
                  </th>
                  {columnSizes.map((size) => (
                    <th
                      key={size}
                      scope='col'
                      className='min-w-[8rem] px-3 py-3 text-sm font-semibold text-foreground'>
                      {size || "No size"}
                    </th>
                  ))}
                  <th
                    scope='col'
                    className='px-4 py-3 text-right text-xs font-medium text-muted-foreground'>
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {rowColors.map((color) => (
                  <tr key={color} className='border-t border-border align-top'>
                    <th
                      scope='row'
                      className='sticky left-0 z-10 bg-background px-4 py-4 text-sm font-medium text-foreground'>
                      {color ? <ColorChipButton name={color} /> : "No color"}
                    </th>
                    {columnSizes.map((size) => (
                      <td key={size} className='space-y-3 px-3 py-3'>
                        {variations.map((variation, index) =>
                          (variation.color || "") === color &&
                          (variation.size || "") === size
                            ? renderCell(variation, index)
                            : null,
                        )}
                      </td>
                    ))}
                    <td className='px-4 py-4 text-right text-sm font-medium tabular-nums text-foreground'>
                      {stockOf(
                        variations.filter((v) => (v.color || "") === color),
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Bulk meta — write once per size/color, apply to matching variants */}
          <BulkVariantMetaPanel
            variations={formData.variation}
            onApply={(updated: IVariation[]) =>
              updateFormData({ ...formData, variation: updated })
            }
          />
        </section>
      )}
    </div>
  );
};

export default V2SimpleVariationManager;
