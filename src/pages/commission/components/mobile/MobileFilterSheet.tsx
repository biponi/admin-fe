import { useState } from "react";
import { X } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose,
} from "../../../../components/ui/drawer";
import type { CommissionStatus } from "../../../../api/commission";
import type { FilterState } from "../../types";
import { STATUS_LABELS } from "../../types";
import { COMMISSION_COLUMNS, isColumnFilterActive, type ColumnDef } from "../../columns";
import {
  DateFilterBody,
  NumberFilterBody,
  SelectFilterBody,
  TextFilterBody,
  statusOptions,
} from "../FilterBodies";
import { StatusBadge } from "../StatusBadge";

interface SelectFacetOptions {
  users: Array<{ userId: string; userName: string; count: number }>;
  statusCounts: Record<string, number>;
}

interface MobileFilterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: FilterState;
  onFilterChange: (key: ColumnDef["key"], value: unknown) => void;
  onClearAll: () => void;
  facets?: SelectFacetOptions;
  dateAnchor?: string | null;
}

/** All per-column filter bodies stacked in one scrollable sheet (mobile). */
export function MobileFilterSheet({
  open,
  onOpenChange,
  filters,
  onFilterChange,
  onClearAll,
  facets,
  dateAnchor,
}: MobileFilterSheetProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const toggleUser = (value: string) => {
    onFilterChange(
      "user",
      filters.users.includes(value)
        ? filters.users.filter((u) => u !== value)
        : [...filters.users, value],
    );
  };

  const toggleStatus = (value: string) => {
    onFilterChange(
      "status",
      filters.statuses.includes(value as CommissionStatus)
        ? filters.statuses.filter((s) => s !== value)
        : [...filters.statuses, value as CommissionStatus],
    );
  };

  const renderBody = (column: ColumnDef) => {
    switch (column.key) {
      case "user": {
        const options = (facets?.users ?? []).map((u) => ({
          value: u.userId,
          label: u.userName,
          count: u.count,
        }));
        return (
          <SelectFilterBody
            options={options}
            selected={filters.users}
            emptyText="No users in the current results."
            onToggle={toggleUser}
          />
        );
      }
      case "status": {
        const options = statusOptions(
          facets?.statusCounts,
          Object.keys(STATUS_LABELS) as CommissionStatus[],
        );
        return (
          <SelectFilterBody
            options={options}
            selected={filters.statuses}
            emptyText="No statuses match."
            onToggle={toggleStatus}
            renderLabel={(value) => <StatusBadge status={value as CommissionStatus} />}
          />
        );
      }
      case "product":
        return (
          <TextFilterBody
            value={filters.product}
            column={column}
            onChange={(value) => onFilterChange("product", value)}
          />
        );
      case "date":
      case "paid":
        return (
          <DateFilterBody
            value={column.key === "date" ? filters.date : filters.paid}
            onChange={(value) => onFilterChange(column.key, value)}
            anchor={dateAnchor}
          />
        );
      default: {
        const range =
          column.key === "order"
            ? filters.order
            : column.key === "price"
              ? filters.price
              : column.key === "pct"
                ? filters.pct
                : filters.amount;
        return (
          <NumberFilterBody
            value={range}
            column={column}
            onChange={(value) => onFilterChange(column.key, value)}
          />
        );
      }
    }
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="cmz-dialog max-h-[88vh]">
        <DrawerHeader className="flex flex-row items-start justify-between border-b border-border pb-3">
          <div>
            <DrawerTitle className="text-base font-semibold text-foreground">Filters</DrawerTitle>
            <DrawerDescription className="text-xs text-muted-foreground">
              Tap a field to narrow the results
            </DrawerDescription>
          </div>
          <DrawerClose asChild>
            <button className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border bg-background text-muted-foreground">
              <X size={15} />
            </button>
          </DrawerClose>
        </DrawerHeader>

        <div className="space-y-2 overflow-y-auto px-3 py-3" style={{ maxHeight: "62vh" }}>
          {COMMISSION_COLUMNS.map((column) => {
            const active = isColumnFilterActive(column, filters);
            const isOpen = expanded === column.key;
            return (
              <div
                key={column.key}
                className={`rounded-xl border ${active ? "border-primary" : "border-border"}`}
              >
                <button
                  className="flex w-full items-center justify-between px-3.5 py-3 text-left"
                  onClick={() => setExpanded(isOpen ? null : column.key)}
                >
                  <span className="flex items-center gap-2 text-[13.5px] font-medium text-foreground">
                    {column.label}
                    {active && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                  </span>
                  <span className="text-[12px] text-muted-foreground">{isOpen ? "Hide" : "Edit"}</span>
                </button>
                {isOpen && <div className="border-t border-border px-1 pb-1">{renderBody(column)}</div>}
              </div>
            );
          })}
        </div>

        <DrawerFooter className="flex-row gap-2 border-t border-border pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <button
            className="h-11 flex-1 rounded-xl border border-border text-[13px] font-semibold text-muted-foreground active:bg-muted"
            onClick={onClearAll}
          >
            Clear all
          </button>
          <DrawerClose asChild>
            <button className="h-11 flex-1 rounded-xl bg-primary text-[13px] font-semibold text-primary-foreground active:bg-primary/90">
              Done
            </button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
