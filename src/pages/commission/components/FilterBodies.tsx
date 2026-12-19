import type { ReactNode } from "react";
import { Check } from "lucide-react";
import type { CommissionStatus } from "../../../api/commission";
import type { RangeFilter, DateRangeFilter } from "../types";
import type { ColumnDef } from "../columns";
import { STATUS_LABELS } from "../types";
import { StatusBadge } from "./StatusBadge";

/** Reference-styled checkbox (visual only — toggles handled by parents). */
export function Checkbox({ on }: { on: boolean }) {
  return (
    <span className={`check${on ? " on" : ""}`}>
      {on && <Check size={12} strokeWidth={3} />}
    </span>
  );
}

interface DateFilterBodyProps {
  value: DateRangeFilter;
  onChange: (value: DateRangeFilter) => void;
  /** Anchor date (ISO yyyy-mm-dd) for quick ranges — the latest order date. */
  anchor?: string | null;
}

const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const toIsoDate = (value: string | null | undefined) => {
  if (!value) return isoDate(new Date());
  return value.slice(0, 10);
};

/** From/to date inputs plus quick-range presets anchored to the given date. */
export function DateFilterBody({
  value,
  onChange,
  anchor,
}: DateFilterBodyProps) {
  const anchorIso = toIsoDate(anchor);

  const presets = (() => {
    const a = new Date(`${anchorIso}T00:00:00`);
    const back = (n: number) => {
      const d = new Date(a);
      d.setDate(d.getDate() - (n - 1));
      return isoDate(d);
    };
    const monthStart = (offset: number) => {
      const d = new Date(a.getFullYear(), a.getMonth() - offset, 1);
      return isoDate(d);
    };
    const monthEnd = (offset: number) => {
      const d = new Date(a.getFullYear(), a.getMonth() - offset + 1, 0);
      return isoDate(d);
    };
    return [
      { label: "Last 7 days", from: back(7), to: anchorIso },
      { label: "Last 14 days", from: back(14), to: anchorIso },
      { label: "This month", from: monthStart(0), to: monthEnd(0) },
      { label: "Last month", from: monthStart(1), to: monthEnd(1) },
    ];
  })();

  return (
    <>
      <div className='sec'>
        <span className='lbl'>Quick ranges (relative to latest order)</span>
        <div className='presets'>
          {presets.map((preset) => (
            <button
              key={preset.label}
              className='cmz-btn cmz-btn-outline cmz-btn-sm'
              onClick={() => onChange({ from: preset.from, to: preset.to })}>
              {preset.label}
            </button>
          ))}
        </div>
      </div>
      <div className='sec'>
        <div className=' grid grid-cols-1 gap-2'>
          <label>
            <span className='lbl'>From</span>
            <input
              type='date'
              className='cmz-input'
              value={value.from ?? ""}
              onChange={(e) =>
                onChange({ ...value, from: e.target.value || undefined })
              }
            />
          </label>
          <label>
            <span className='lbl'>To</span>
            <input
              type='date'
              className='cmz-input'
              value={value.to ?? ""}
              onChange={(e) =>
                onChange({ ...value, to: e.target.value || undefined })
              }
            />
          </label>
        </div>
      </div>
    </>
  );
}

interface SelectFilterBodyProps {
  options: Array<{ value: string; label: string; count: number }>;
  selected: string[];
  onToggle: (value: string) => void;
  renderLabel?: (value: string) => ReactNode;
  emptyText: string;
}

/** Checkbox list of distinct values with counts (facet-backed). */
export function SelectFilterBody({
  options,
  selected,
  onToggle,
  renderLabel,
  emptyText,
}: SelectFilterBodyProps) {
  return (
    <div className='sec' style={{ gap: 2 }}>
      <span className='lbl' style={{ padding: "0 8px 4px" }}>
        Show only
      </span>
      {options.length === 0 && (
        <span className='lbl' style={{ padding: "0 8px 8px" }}>
          {emptyText}
        </span>
      )}
      {options.map((option) => (
        <button
          key={option.value}
          className='opt'
          onClick={() => onToggle(option.value)}>
          <Checkbox on={selected.includes(option.value)} />
          <span className='grow'>
            {renderLabel ? renderLabel(option.value) : option.label}
          </span>
          <span className='cnt'>{option.count.toLocaleString()}</span>
        </button>
      ))}
    </div>
  );
}

interface NumberFilterBodyProps {
  value: RangeFilter;
  onChange: (value: RangeFilter) => void;
  column: ColumnDef;
}

/** Min/max numeric range inputs. */
export function NumberFilterBody({
  value,
  onChange,
  column,
}: NumberFilterBodyProps) {
  return (
    <div className='sec'>
      <span className='lbl'>Between</span>
      <div className='row2'>
        <label>
          <span className='lbl'>Min</span>
          <input
            type='number'
            step='any'
            className='cmz-input'
            placeholder='Any'
            value={value.min ?? ""}
            onChange={(e) =>
              onChange({ ...value, min: e.target.value || undefined })
            }
          />
        </label>
        <label>
          <span className='lbl'>Max</span>
          <input
            type='number'
            step='any'
            className='cmz-input'
            placeholder='Any'
            value={value.max ?? ""}
            onChange={(e) =>
              onChange({ ...value, max: e.target.value || undefined })
            }
          />
        </label>
      </div>
      {column.key === "pct" && (
        <span className='lbl'>
          For percentage-type commissions enter the rate as shown, e.g. 2 for 2%
        </span>
      )}
    </div>
  );
}

interface TextFilterBodyProps {
  value: string;
  onChange: (value: string) => void;
  column: ColumnDef;
}

/** Contains-text filter. */
export function TextFilterBody({
  value,
  onChange,
  column,
}: TextFilterBodyProps) {
  return (
    <div className='sec'>
      <span className='lbl'>Contains</span>
      <input
        className='cmz-input'
        placeholder={`Filter ${column.label.toLowerCase()}…`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoFocus
      />
    </div>
  );
}

/** Convenience: options list for the status column from facet counts. */
export const statusOptions = (
  counts: Record<string, number> | undefined,
  statuses: CommissionStatus[],
) =>
  statuses.map((status) => ({
    value: status,
    label: STATUS_LABELS[status],
    count: counts?.[status] ?? 0,
  }));
