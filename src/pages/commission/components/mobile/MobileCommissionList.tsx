import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ListFilter,
  MoreHorizontal,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { Commission, CommissionStatus, FilteredSetAggregates } from "../../../../api/commission";
import type { FilterState, SortState } from "../../types";
import { PAGE_SIZE_OPTIONS } from "../../types";
import {
  COMMISSION_COLUMNS,
  columnFilterChipText,
  isColumnFilterActive,
  sortChipText,
  type ColumnDef,
} from "../../columns";
import { MobileCommissionCard } from "./MobileCommissionCard";
import { MobileFilterSheet } from "./MobileFilterSheet";
import { MobileSortSheet } from "./MobileSortSheet";
import { MobileActionsSheet } from "./MobileActionsSheet";
import { MobileMoreSheet } from "./MobileMoreSheet";

interface SelectFacetOptions {
  users: Array<{ userId: string; userName: string; count: number }>;
  statusCounts: Record<string, number>;
}

interface MobileCommissionListProps {
  totalItems: number;
  aggregates: FilteredSetAggregates | null;
  isHeaderLoading: boolean;

  rows: Commission[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;

  searchInput: string;
  onSearchChange: (value: string) => void;

  filters: FilterState;
  onFilterChange: (key: ColumnDef["key"], value: unknown) => void;
  onRemoveColumnFilter: (key: string) => void;
  onRemoveSearch: () => void;
  onClearAllFilters: () => void;
  userNameById: Map<string, string>;

  sort: SortState;
  onSortChange: (sort: SortState) => void;
  onRemoveSort: () => void;

  facets?: SelectFacetOptions;
  dateAnchor?: string | null;

  hasActiveFilters: boolean;
  onReset: () => void;

  isRowSelected: (id: string) => boolean;
  toggleRow: (id: string) => void;
  hasUpdatePermission: boolean;
  onMarkPaid: (row: Commission) => void;

  selectionCount: number;
  filteredCount: number;
  onOpenAction: (status: CommissionStatus, scope: "selected" | "all-matching") => void;
  onClearSelection: () => void;

  onShowUserTotals: () => void;
  exportProps: React.ComponentProps<typeof MobileMoreSheet>["exportProps"];

  page: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const money = (n: number) =>
  n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Native-app-style commission screen: compact header, search, sheets, card list, pager. */
export function MobileCommissionList({
  totalItems,
  aggregates,
  isHeaderLoading,
  rows,
  isLoading,
  error,
  onRetry,
  searchInput,
  onSearchChange,
  filters,
  onFilterChange,
  onRemoveColumnFilter,
  onRemoveSearch,
  onClearAllFilters,
  userNameById,
  sort,
  onSortChange,
  onRemoveSort,
  facets,
  dateAnchor,
  hasActiveFilters,
  onReset,
  isRowSelected,
  toggleRow,
  hasUpdatePermission,
  onMarkPaid,
  selectionCount,
  filteredCount,
  onOpenAction,
  onClearSelection,
  onShowUserTotals,
  exportProps,
  page,
  totalPages,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: MobileCommissionListProps) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const activeFilterCount = COMMISSION_COLUMNS.filter((c) => isColumnFilterActive(c, filters)).length;
  const activeColumns = COMMISSION_COLUMNS.filter((c) => isColumnFilterActive(c, filters));
  const sortText = sortChipText(sort);
  const hasChips = !!searchInput.trim() || activeColumns.length > 0 || !!sortText;

  return (
    <div className="space-y-3 pb-24">
      {/* compact header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Commissions</h1>
        <p className="text-[13px] text-muted-foreground">{totalItems.toLocaleString()} commission lines</p>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        <div className="shrink-0 rounded-xl border border-border bg-background px-3 py-2">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Matching</p>
          <p className="text-[14px] font-semibold text-foreground">
            {isHeaderLoading ? "…" : (aggregates?.totalMatching ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="shrink-0 rounded-xl border border-border bg-background px-3 py-2">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Users</p>
          <p className="text-[14px] font-semibold text-foreground">
            {isHeaderLoading ? "…" : (aggregates?.distinctUsers ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="shrink-0 rounded-xl border border-border bg-background px-3 py-2">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Amount</p>
          <p className="text-[14px] font-semibold text-foreground">
            {isHeaderLoading ? "…" : money(aggregates?.totalAmount ?? 0)}
          </p>
        </div>
      </div>

      {/* search + icon actions */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            className="h-11 w-full rounded-xl border border-border bg-background pl-9 pr-9 text-[14px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
            placeholder="Search orders, users, products…"
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search all columns"
          />
          {searchInput && (
            <button
              aria-label="Clear search"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-muted-foreground"
            >
              <X size={13} />
            </button>
          )}
        </div>
        <button
          aria-label="Filters"
          onClick={() => setFilterOpen(true)}
          className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border bg-background text-muted-foreground"
        >
          <ListFilter size={17} />
          {activeFilterCount > 0 && (
            <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
              {activeFilterCount}
            </span>
          )}
        </button>
        <button
          aria-label="Sort"
          onClick={() => setSortOpen(true)}
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border bg-background ${
            sort.key ? "border-primary text-foreground" : "border-border text-muted-foreground"
          }`}
        >
          <SlidersHorizontal size={17} />
        </button>
        <button
          aria-label="More"
          onClick={() => setMoreOpen(true)}
          className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border bg-background text-muted-foreground"
        >
          <MoreHorizontal size={17} />
          {hasUpdatePermission && selectionCount > 0 && (
            <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
              {selectionCount > 99 ? "99+" : selectionCount}
            </span>
          )}
        </button>
      </div>

      {/* active filter / sort chips */}
      {hasChips && (
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {searchInput.trim() && (
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-muted py-1 pl-3 pr-1 text-[12px] text-foreground">
              Search: “{searchInput.trim()}”
              <button onClick={onRemoveSearch} className="grid h-[18px] w-[18px] place-items-center rounded-full">
                <X size={11} />
              </button>
            </span>
          )}
          {activeColumns.map((column) => (
            <span
              key={column.key}
              className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-muted py-1 pl-3 pr-1 text-[12px] text-foreground"
            >
              {columnFilterChipText(column, filters, userNameById)}
              <button
                onClick={() => onRemoveColumnFilter(column.key)}
                className="grid h-[18px] w-[18px] place-items-center rounded-full"
              >
                <X size={11} />
              </button>
            </span>
          ))}
          {sortText && (
            <span className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-muted py-1 pl-3 pr-1 text-[12px] text-foreground">
              {sortText}
              <button onClick={onRemoveSort} className="grid h-[18px] w-[18px] place-items-center rounded-full">
                <X size={11} />
              </button>
            </span>
          )}
        </div>
      )}

      {/* card list */}
      {error ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border py-12 text-center text-muted-foreground">
          <SearchX size={26} />
          <div>
            <p className="font-semibold text-foreground">Could not load commissions</p>
            <p className="text-[13px]">{error}</p>
          </div>
          <button
            onClick={onRetry}
            className="rounded-xl border border-border px-3 py-1.5 text-[13px] font-medium text-foreground"
          >
            Retry
          </button>
        </div>
      ) : isLoading ? (
        <div className="space-y-2.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-[148px] animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border py-12 text-center text-muted-foreground">
          <SearchX size={26} />
          <div>
            <p className="font-semibold text-foreground">No commissions match</p>
            <p className="text-[13px]">Try removing a filter or changing the search.</p>
          </div>
          {hasActiveFilters && (
            <button
              onClick={onReset}
              className="rounded-xl border border-border px-3 py-1.5 text-[13px] font-medium text-foreground"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {rows.map((row) => (
            <MobileCommissionCard
              key={row.id}
              row={row}
              isSelected={isRowSelected(row.id)}
              onToggle={() => toggleRow(row.id)}
              hasUpdatePermission={hasUpdatePermission}
              onMarkPaid={onMarkPaid}
            />
          ))}
        </div>
      )}

      {/* pager */}
      {!isLoading && !error && rows.length > 0 && (
        <div className="flex items-center justify-between gap-2 pt-1">
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="h-10 rounded-xl border border-border bg-background px-2 text-[13px] text-foreground"
            aria-label="Rows per page"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
          <div className="flex items-center gap-2">
            <button
              disabled={page === 0}
              onClick={() => onPageChange(page - 1)}
              aria-label="Previous page"
              className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-background text-muted-foreground disabled:opacity-40"
            >
              <ChevronLeft size={17} />
            </button>
            <span className="text-[13px] text-muted-foreground">
              {page + 1} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages - 1}
              onClick={() => onPageChange(page + 1)}
              aria-label="Next page"
              className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-background text-muted-foreground disabled:opacity-40"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      )}

      <MobileFilterSheet
        open={filterOpen}
        onOpenChange={setFilterOpen}
        filters={filters}
        onFilterChange={onFilterChange}
        onClearAll={onClearAllFilters}
        facets={facets}
        dateAnchor={dateAnchor}
      />
      <MobileSortSheet open={sortOpen} onOpenChange={setSortOpen} sort={sort} onApply={onSortChange} />
      <MobileActionsSheet
        open={actionsOpen}
        onOpenChange={setActionsOpen}
        selectedCount={selectionCount}
        filteredCount={filteredCount}
        onOpenAction={onOpenAction}
        onClearSelection={onClearSelection}
      />
      <MobileMoreSheet
        open={moreOpen}
        onOpenChange={setMoreOpen}
        onShowUserTotals={onShowUserTotals}
        onOpenBulkActions={hasUpdatePermission ? () => setActionsOpen(true) : undefined}
        selectionCount={selectionCount}
        onReset={onReset}
        resetDisabled={!hasActiveFilters && !sort.key}
        exportProps={exportProps}
      />
    </div>
  );
}
