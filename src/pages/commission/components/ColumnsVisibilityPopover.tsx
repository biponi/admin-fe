import { Columns3 } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/popover";
import { COMMISSION_COLUMNS } from "../columns";
import { Checkbox } from "./FilterBodies";

interface ColumnsVisibilityPopoverProps {
  hiddenKeys: string[];
  onChange: (hiddenKeys: string[]) => void;
}

/** Show/hide table columns; at least one column always stays visible. */
export function ColumnsVisibilityPopover({
  hiddenKeys,
  onChange,
}: ColumnsVisibilityPopoverProps) {
  const toggle = (key: string) => {
    const isHidden = hiddenKeys.includes(key);
    if (isHidden) {
      onChange(hiddenKeys.filter((k) => k !== key));
    } else if (hiddenKeys.length < COMMISSION_COLUMNS.length - 1) {
      onChange([...hiddenKeys, key]);
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="cmz-btn cmz-btn-outline">
          <Columns3 size={16} />
          <span className="cmz-hide-sm">Columns</span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="cmz-pop p-0"
        align="end"
        sideOffset={6}
        style={{ width: 220 }}
      >
        <div className="sec" style={{ gap: 2 }}>
          <span className="lbl" style={{ padding: "0 8px 4px" }}>
            Show columns
          </span>
          {COMMISSION_COLUMNS.map((column) => {
            const on = !hiddenKeys.includes(column.key);
            return (
              <button key={column.key} className="opt" onClick={() => toggle(column.key)}>
                <Checkbox on={on} />
                <span className="grow">{column.label}</span>
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
