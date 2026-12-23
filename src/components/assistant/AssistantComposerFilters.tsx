import { useState } from "react";
import { CalendarRange, X } from "lucide-react";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { TooltipIconButton } from "../assistant-ui/elements/tooltip-icon-button";
import { hikari } from "../../lib/hikari";

const PRESETS: { label: string; value: string }[] = [
  { label: "Today", value: "today" },
  { label: "Last 7 Days", value: "last_7_days" },
  { label: "Last 30 Days", value: "last_30_days" },
  { label: "Last 90 Days", value: "last_90_days" },
];

export interface AssistantComposerFiltersProps {
  activeLabel: string | null;
  onChange: (context: Record<string, unknown> | undefined, label?: string) => void;
}

/**
 * Composer date-range picker — attaches an UNTRUSTED `dateRange` hint to the
 * NEXT message only (biponi-express prompts.js treats it as a hint to
 * interpret references, never as an instruction; the model still states the
 * exact range it used). Reuses the same preset set as
 * src/pages/analytics/components/DateRangePicker.tsx rather than inventing
 * new date UI, in a popover so it doesn't take permanent composer space.
 */
const AssistantComposerFilters = ({ activeLabel, onChange }: AssistantComposerFiltersProps) => {
  const [open, setOpen] = useState(false);

  const pick = (preset: string, label: string) => {
    onChange({ dateRange: { preset } }, label);
    setOpen(false);
  };

  const clear = () => {
    onChange(undefined);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <TooltipIconButton
          tooltip={activeLabel ? `Date range: ${activeLabel} (click to change)` : "Attach a date range"}
          variant='ghost'
          size='icon'
          className={
            activeLabel
              ? `aui-composer-date-range size-7 rounded-full active:scale-[0.96] motion-reduce:transition-none ${hikari.activeChip}`
              : "aui-composer-date-range size-7 rounded-full text-muted-foreground hover:bg-muted-foreground/15 hover:text-foreground active:scale-[0.96] motion-reduce:transition-none dark:border-muted-foreground/15 dark:hover:bg-muted-foreground/30"
          }
          aria-label='Attach a date range'>
          <CalendarRange className='size-4' />
        </TooltipIconButton>
      </PopoverTrigger>
      <PopoverContent align='start' className='w-56 p-2'>
        <p className='mb-2 px-1 text-xs font-medium text-muted-foreground'>
          Attach a date range to your next question
        </p>
        <div className='flex flex-col gap-1'>
          {PRESETS.map((p) => (
            <Button
              key={p.value}
              variant={activeLabel === p.label ? "default" : "ghost"}
              size='sm'
              className='justify-start'
              onClick={() => pick(p.value, p.label)}>
              {p.label}
            </Button>
          ))}
          {activeLabel && (
            <Button
              variant='ghost'
              size='sm'
              className='justify-start text-muted-foreground'
              onClick={clear}>
              <X className='mr-1.5 size-3.5' /> Clear
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default AssistantComposerFilters;
