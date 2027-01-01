import { ListChecks, RotateCcw, Users } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerClose,
} from "../../../../components/ui/drawer";
import type { CommissionTableQueryParams } from "../../../../api/commission";
import type { ColumnDef } from "../../columns";
import { ExportPopover } from "../ExportPopover";

interface MobileMoreSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onShowUserTotals: () => void;
  onOpenBulkActions?: () => void;
  selectionCount: number;
  onReset: () => void;
  resetDisabled: boolean;
  exportProps: {
    selectedIds: string[] | null;
    excludedIds: string[];
    selectedCount: number;
    filteredCount: number;
    visibleColumns: ColumnDef[];
    filterParams: Omit<
      CommissionTableQueryParams,
      "page" | "limit" | "sortBy" | "sortOrder" | "includeFacets"
    >;
    notes: string[];
    todayIso: string;
  };
}

/** Overflow menu: user totals, export, reset (mobile). */
export function MobileMoreSheet({
  open,
  onOpenChange,
  onShowUserTotals,
  onOpenBulkActions,
  selectionCount,
  onReset,
  resetDisabled,
  exportProps,
}: MobileMoreSheetProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader className="border-b border-border pb-3 text-left">
          <DrawerTitle className="text-base font-semibold text-foreground">More</DrawerTitle>
        </DrawerHeader>

        <div className="space-y-1.5 px-3 py-3">
          <button
            onClick={() => {
              onShowUserTotals();
              onOpenChange(false);
            }}
            className="flex w-full items-center gap-3 rounded-xl border border-border px-3.5 py-3 text-left text-[13.5px] font-medium text-foreground active:bg-muted"
          >
            <Users size={16} className="text-muted-foreground" />
            User totals
          </button>

          {onOpenBulkActions && (
            <button
              onClick={() => {
                onOpenChange(false);
                onOpenBulkActions();
              }}
              className="flex w-full items-center gap-3 rounded-xl border border-border px-3.5 py-3 text-left text-[13.5px] font-medium text-foreground active:bg-muted"
            >
              <ListChecks size={16} className="text-muted-foreground" />
              <span className="flex-1">Bulk actions</span>
              {selectionCount > 0 && (
                <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                  {selectionCount > 99 ? "99+" : selectionCount}
                </span>
              )}
            </button>
          )}

          <div className="rounded-xl border border-border px-3.5 py-3">
            <div className="mb-2 flex items-center gap-3 text-[13.5px] font-medium text-foreground">
              Export
            </div>
            <ExportPopover {...exportProps} />
          </div>

          <button
            onClick={() => {
              onReset();
              onOpenChange(false);
            }}
            disabled={resetDisabled}
            className="flex w-full items-center gap-3 rounded-xl border border-border px-3.5 py-3 text-left text-[13.5px] font-medium text-foreground disabled:opacity-40 active:bg-muted"
          >
            <RotateCcw size={16} className="text-muted-foreground" />
            Reset search, filters and sorting
          </button>
        </div>

        <DrawerFooter className="border-t border-border pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <DrawerClose asChild>
            <button className="h-11 w-full rounded-xl border border-border text-[13px] font-semibold text-muted-foreground active:bg-muted">
              Close
            </button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
