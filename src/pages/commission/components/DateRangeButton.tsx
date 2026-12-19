import { useState } from "react";
import { CalendarDays } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/popover";
import type { DateRangeFilter } from "../types";
import { DateFilterBody } from "./FilterBodies";

interface DateRangeButtonProps {
  value: DateRangeFilter;
  onChange: (value: DateRangeFilter) => void;
  anchor?: string | null;
}

const fmtDate = (iso?: string) => {
  if (!iso) return "…";
  const d = new Date(`${iso}T00:00:00`);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

/** Toolbar date-range button with quick presets (Date column filter). */
export function DateRangeButton({ value, onChange, anchor }: DateRangeButtonProps) {
  const [open, setOpen] = useState(false);
  const active = !!(value.from || value.to);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="cmz-btn cmz-btn-outline">
          <CalendarDays size={16} />
          <span>
            {active ? `${fmtDate(value.from)} – ${fmtDate(value.to)}` : "Date range"}
          </span>
          {active && <span className="dot" />}
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="cmz-pop cmz-pop-date p-0"
        align="start"
        sideOffset={6}
        style={{ width: 440 }}
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <DateFilterBody value={value} onChange={onChange} anchor={anchor} />
        <div className="sec">
          <div className="foot">
            <button
              className="cmz-btn cmz-btn-ghost cmz-btn-sm"
              disabled={!active}
              onClick={() => onChange({})}
            >
              Clear
            </button>
            <button
              className="cmz-btn cmz-btn-primary cmz-btn-sm"
              onClick={() => setOpen(false)}
            >
              Done
            </button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
