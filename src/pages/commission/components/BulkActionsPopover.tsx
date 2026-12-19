import { useState } from "react";
import { BadgeCheck, ListChecks } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/popover";
import type { CommissionStatus } from "../../../api/commission";

interface BulkActionsPopoverProps {
  selectedCount: number;
  filteredCount: number;
  hasUpdatePermission: boolean;
  onOpenAction: (status: CommissionStatus, scope: "selected" | "all-matching") => void;
  onClearSelection: () => void;
}

const ACTION_ORDER: CommissionStatus[] = [
  "paid",
  "unpaid",
  "pending",
  "hold",
  "cancelled",
  "removed",
];

const ACTION_LABEL: Record<CommissionStatus, string> = {
  paid: "Mark as paid",
  unpaid: "Mark as unpaid",
  pending: "Mark as pending",
  hold: "Put on hold",
  cancelled: "Cancel commissions",
  removed: "Remove commissions",
};

/** Selection helpers + the six status actions, matching the reference menu. */
export function BulkActionsPopover({
  selectedCount,
  filteredCount,
  hasUpdatePermission,
  onOpenAction,
  onClearSelection,
}: BulkActionsPopoverProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="cmz-btn cmz-btn-outline" disabled={!hasUpdatePermission}>
          <ListChecks size={16} />
          <span className="cmz-hide-sm">Bulk actions</span>
          {selectedCount > 0 && (
            <span className="count">{selectedCount.toLocaleString()}</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="cmz-pop p-0"
        align="end"
        sideOffset={6}
        style={{ width: 250 }}
      >
        <div className="sec" style={{ gap: 2 }}>
          <span className="lbl" style={{ padding: "0 8px 4px" }}>
            Select
          </span>
          <span className="lbl" style={{ padding: "0 8px" }}>
            Use the row checkboxes or the header checkbox to select rows. Selection spans
            pages.
          </span>
          <button
            className="opt"
            disabled={selectedCount === 0}
            onClick={() => {
              onClearSelection();
              close();
            }}
          >
            <span className="grow">Clear selection</span>
            <span className="cnt">{selectedCount.toLocaleString()}</span>
          </button>
        </div>
        <div className="sec" style={{ gap: 2 }}>
          <span className="lbl" style={{ padding: "0 8px 4px" }}>
            {selectedCount > 0
              ? `Apply to ${selectedCount.toLocaleString()} selected ${
                  selectedCount === 1 ? "line" : "lines"
                }`
              : "Select rows to apply an action"}
          </span>
          {ACTION_ORDER.map((status) => (
            <button
              key={status}
              className="opt"
              disabled={selectedCount === 0}
              onClick={() => {
                onOpenAction(status, "selected");
                close();
              }}
            >
              {status === "paid" ? <BadgeCheck size={15} /> : <span style={{ width: 15 }} />}
              <span className="grow">{ACTION_LABEL[status]}</span>
            </button>
          ))}
        </div>
        <div className="sec" style={{ gap: 2 }}>
          <span className="lbl" style={{ padding: "0 8px 4px" }}>
            All matching rows ({filteredCount.toLocaleString()})
          </span>
          <span className="lbl" style={{ padding: "0 8px" }}>
            Applies to every row matching the current filters — not just this page.
          </span>
          {ACTION_ORDER.map((status) => (
            <button
              key={status}
              className="opt"
              onClick={() => {
                onOpenAction(status, "all-matching");
                close();
              }}
            >
              {status === "paid" ? <BadgeCheck size={15} /> : <span style={{ width: 15 }} />}
              <span className="grow">{ACTION_LABEL[status]} (all matching)</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
