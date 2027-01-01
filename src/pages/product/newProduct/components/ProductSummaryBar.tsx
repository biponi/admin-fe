// Product identity strip shown above the create/edit tabs. Presentational only.
import React from "react";
import { Package } from "lucide-react";
import { Switch } from "../../../../components/ui/switch";

interface ProductSummaryBarProps {
  imageSrc?: string;
  name: string;
  sku?: string;
  categoryCount: number;
  variantCount: number;
  quantity?: number | string;
  active: boolean;
  onActiveChange: (active: boolean) => void;
}

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

export const ProductSummaryBar: React.FC<ProductSummaryBarProps> = ({
  imageSrc,
  name,
  sku,
  categoryCount,
  variantCount,
  quantity,
  active,
  onActiveChange,
}) => (
  <div className='flex items-center gap-4 rounded-xl border border-border bg-background p-3 md:p-4'>
    <div className='flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted'>
      {imageSrc ? (
        <img src={imageSrc} alt='' className='h-full w-full object-cover' />
      ) : (
        <Package className='h-6 w-6 text-muted-foreground' />
      )}
    </div>
    <div className='min-w-0 flex-1'>
      <p className='truncate text-base font-semibold leading-tight text-foreground'>
        {name}
      </p>
      <div className='mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground'>
        <span className='truncate'>{sku ? `SKU ${sku}` : "No SKU yet"}</span>
        <span>{plural(categoryCount, "category", "categories")}</span>
        {variantCount > 0 && (
          <span>{plural(variantCount, "variant", "variants")}</span>
        )}
        <span className='tabular-nums'>{Number(quantity) || 0} in stock</span>
      </div>
    </div>
    <label className='flex shrink-0 cursor-pointer items-center gap-2'>
      <span
        className={`text-sm font-medium ${
          active
            ? "text-emerald-700 dark:text-emerald-400"
            : "text-muted-foreground"
        }`}>
        {active ? "Active" : "Inactive"}
      </span>
      <Switch
        checked={active}
        onCheckedChange={onActiveChange}
        aria-label='Product is active'
        className='data-[state=checked]:bg-emerald-600'
      />
    </label>
  </div>
);
