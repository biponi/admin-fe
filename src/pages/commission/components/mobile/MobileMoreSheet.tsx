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
        <DrawerHeader className="border-b border-zinc-200 pb-3 text-left">
          <DrawerTitle className="text-base font-semibold text-zinc-900">More</DrawerTitle>
        </DrawerHeader>

        <div className="space-y-1.5 px-3 py-3">
          <button
            onClick={() => {
              onShowUserTotals();
              onOpenChange(false);
            }}
            className="flex w-full items-center gap-3 rounded-xl border border-zinc-200 px-3.5 py-3 text-left text-[13.5px] font-medium text-zinc-700 active:bg-zinc-50"
          >
            <Users size={16} className="text-zinc-500" />
            User totals
          </button>

          {onOpenBulkActions && (
            <button
              onClick={() => {
                onOpenChange(false);
                onOpenBulkActions();
              }}
              className="flex w-full items-center gap-3 rounded-xl border border-zinc-200 px-3.5 py-3 text-left text-[13.5px] font-medium text-zinc-700 active:bg-zinc-50"
            >
              <ListChecks size={16} className="text-zinc-500" />
              <span className="flex-1">Bulk actions</span>
              {selectionCount > 0 && (
                <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-zinc-900 px-1 text-[10px] font-semibold text-white">
                  {selectionCount > 99 ? "99+" : selectionCount}
                </span>
              )}
            </button>
          )}

          <div className="rounded-xl border border-zinc-200 px-3.5 py-3">
            <div className="mb-2 flex items-center gap-3 text-[13.5px] font-medium text-zinc-700">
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
            className="flex w-full items-center gap-3 rounded-xl border border-zinc-200 px-3.5 py-3 text-left text-[13.5px] font-medium text-zinc-700 disabled:opacity-40 active:bg-zinc-50"
          >
            <RotateCcw size={16} className="text-zinc-500" />
            Reset search, filters and sorting
          </button>
        </div>

        <DrawerFooter className="border-t border-zinc-200 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <DrawerClose asChild>
            <button className="h-11 w-full rounded-xl border border-zinc-200 text-[13px] font-semibold text-zinc-600 active:bg-zinc-50">
              Close
            </button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
