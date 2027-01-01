// Switches and mode picker for the Variations tab. Presentational only.
import React from "react";
import { Grid3X3, ListChecks } from "lucide-react";
import { Label } from "../../../../components/ui/label";
import { Switch } from "../../../../components/ui/switch";
import { TabsList, TabsTrigger } from "../../../../components/ui/tabs";

interface VariationSettingsProps {
  hasVariation: boolean;
  onHasVariationChange: (value: boolean) => void;
  isSameUnitPrice: boolean;
  onSameUnitPriceChange: (value: boolean) => void;
}

const SettingRow = ({
  id,
  title,
  help,
  checked,
  onChange,
}: {
  id: string;
  title: string;
  help: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) => (
  <div className='flex items-start justify-between gap-6 px-4 py-3.5'>
    <div className='space-y-0.5'>
      <Label
        htmlFor={id}
        className='cursor-pointer text-sm font-medium text-foreground'>
        {title}
      </Label>
      <p id={`${id}-help`} className='text-sm text-muted-foreground'>
        {help}
      </p>
    </div>
    <Switch
      id={id}
      checked={checked}
      onCheckedChange={onChange}
      aria-describedby={`${id}-help`}
      className='mt-0.5 shrink-0 data-[state=checked]:bg-indigo-600'
    />
  </div>
);

export const VariationSettings: React.FC<VariationSettingsProps> = ({
  hasVariation,
  onHasVariationChange,
  isSameUnitPrice,
  onSameUnitPriceChange,
}) => (
  <div className='divide-y divide-border rounded-xl border border-border'>
    <SettingRow
      id='variation-toggle'
      title='This product has variants'
      help={
        hasVariation
          ? "Turning this off removes every variant below."
          : "Turn on if it comes in different colors or sizes."
      }
      checked={hasVariation}
      onChange={onHasVariationChange}
    />
    {hasVariation && (
      <SettingRow
        id='same-price-toggle'
        title='Same price for every variant'
        help="Variants follow the product's unit price."
        checked={isSameUnitPrice}
        onChange={onSameUnitPriceChange}
      />
    )}
  </div>
);

const MODES = [
  {
    value: "v1",
    icon: ListChecks,
    label: "Advanced",
    help: "Edit variants one by one, with their own photos and meta data",
  },
  {
    value: "v2",
    icon: Grid3X3,
    label: "Simple",
    help: "List colors and sizes, and every combination is created for you",
  },
];

/** Must sit inside the variation <Tabs> */
export const VariationModePicker = () => (
  <TabsList className='grid h-auto w-full grid-cols-1 gap-3 bg-transparent p-0 sm:grid-cols-2'>
    {MODES.map((mode) => (
      <TabsTrigger
        key={mode.value}
        value={mode.value}
        className='flex items-start justify-start gap-3 whitespace-normal rounded-xl border border-border bg-background px-4 py-3 text-left shadow-none transition-colors hover:bg-muted/50 data-[state=active]:border-indigo-600 data-[state=active]:bg-indigo-50 data-[state=active]:shadow-none dark:data-[state=active]:border-indigo-400 dark:data-[state=active]:bg-indigo-950/30'>
        <mode.icon className='mt-0.5 h-4 w-4 shrink-0' />
        <span className='space-y-0.5'>
          <span className='block text-sm font-medium text-foreground'>
            {mode.label}
          </span>
          <span className='block text-xs font-normal text-muted-foreground'>
            {mode.help}
          </span>
        </span>
      </TabsTrigger>
    ))}
  </TabsList>
);
