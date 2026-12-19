import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { RotateCcw, Search, SearchX, Users, X } from "lucide-react";
import { toast } from "sonner";
import "./commission-page.css";
import { hasPagePermission } from "../../utils/helperFunction";
import type { Commission, CommissionFacets, CommissionStatus } from "../../api/commission";
import { getCommissionFacets } from "../../api/commission";
import { useCommissionTable } from "./hooks/useCommissionTable";
import { useBulkStatusUpdate } from "./hooks/useBulkStatusUpdate";
import { COMMISSION_COLUMNS, type ColumnDef } from "./columns";
import {
  EMPTY_SORT_STATE,
  type RangeFilter,
  type DateRangeFilter,
} from "./types";
import { PageHeader } from "./components/PageHeader";
import { DataTable } from "./components/DataTable";
import { DateRangeButton } from "./components/DateRangeButton";
import { FilterChips } from "./components/FilterChips";
import { SelectedRowsBar } from "./components/SelectedRowsBar";
import { BulkActionsPopover } from "./components/BulkActionsPopover";
import { ActionDialog } from "./components/ActionDialog";
import { UserTotalsDialog } from "./components/UserTotalsDialog";
import { ExportPopover } from "./components/ExportPopover";
import { ColumnsVisibilityPopover } from "./components/ColumnsVisibilityPopover";
import { Pager } from "./components/Pager";
import { isColumnFilterActive } from "./columns";
import { MobileCommissionList } from "./components/mobile/MobileCommissionList";
import { MobileSelectionBar } from "./components/mobile/MobileSelectionBar";

const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/**
 * Commission management — reference-style data table with per-column sort and
 * filter popovers, facet-backed distinct value filters, bulk status updates
 * (direct / queued / all-matching) and CSV/PDF export.
 */
export const CommissionManagementPage = () => {
  const user = useSelector((state: any) => state?.user);
  const canUpdateStatus = hasPagePermission("Commission", "update_status", user?.permissions || []);

  const table = useCommissionTable();
  const { isBusy, dispatch } = useBulkStatusUpdate(table.refresh);

  const [hiddenColumnKeys, setHiddenColumnKeys] = useState<string[]>([]);
  const [showUserTotals, setShowUserTotals] = useState(false);
  const [action, setAction] = useState<{
    status: CommissionStatus;
    scope: "selected" | "all-matching";
    /** Explicit ids for single-row actions (bypasses the selection set). */
    ids?: string[];
  } | null>(null);
  const [allUserTotals, setAllUserTotals] = useState<CommissionFacets["userTotals"] | null>(
    null,
  );
  const [allStatusBreakdown, setAllStatusBreakdown] = useState<
    CommissionFacets["statuses"] | null
  >(null);

  const visibleColumns = useMemo(
    () => COMMISSION_COLUMNS.filter((c) => !hiddenColumnKeys.includes(c.key)),
    [hiddenColumnKeys],
  );

  const userNameById = useMemo(() => {
    const map = new Map<string, string>();
    (table.facets?.users ?? []).forEach((u) => map.set(u.userId, u.userName));
    (allUserTotals ?? []).forEach((u) => map.set(u.userId, u.userName));
    return map;
  }, [table.facets, allUserTotals]);

  // Dataset-wide user totals + status breakdown for the "All rows" scope of the user-totals dialog.
  useEffect(() => {
    getCommissionFacets({}).then((result) => {
      if (result.success && result.data?.userTotals) setAllUserTotals(result.data.userTotals);
      if (result.success && result.data?.statuses) setAllStatusBreakdown(result.data.statuses);
    });
  }, []);

  // Paint the whole page (shell + modals) white while this page is mounted.
  useEffect(() => {
    document.body.classList.add("cmz-page-open");
    return () => document.body.classList.remove("cmz-page-open");
  }, []);

  const aggregates = table.data?.aggregates ?? null;
  const statusCounts = useMemo(() => {
    const map: Record<string, number> = {};
    (table.facets?.statuses ?? []).forEach((s) => {
      map[s.status] = s.count;
    });
    return map;
  }, [table.facets]);

  const hasActiveFilters = useMemo(() => {
    if (table.filterState.search.trim()) return true;
    return COMMISSION_COLUMNS.some((c) => isColumnFilterActive(c, table.filterState));
  }, [table.filterState]);

  // ── selection helpers for bulk/export ───────────────────────────────────
  const selectedIds =
    table.selection.mode === "ids" ? Array.from(table.selection.ids) : null;
  const excludedIds =
    table.selection.mode === "all-matching"
      ? Array.from(table.selection.excludedIds)
      : [];

  const hiddenSelectedCount = useMemo(() => {
    if (table.selection.mode !== "ids") return 0;
    const visibleIds = new Set(table.rows.map((r) => r.id));
    return selectedIds!.filter((id) => !visibleIds.has(id)).length;
  }, [table.selection, table.rows, selectedIds]);

  // ── column filter routing ────────────────────────────────────────────────
  const handleColumnFilterChange = (key: string, value: unknown) => {
    table.setFilterState((prev) => {
      switch (key) {
        case "user":
          return { ...prev, users: value as string[] };
        case "status":
          return { ...prev, statuses: value as CommissionStatus[] };
        case "product":
          return { ...prev, product: value as string };
        case "date":
          return { ...prev, date: value as DateRangeFilter };
        case "paid":
          return { ...prev, paid: value as DateRangeFilter };
        default:
          return { ...prev, [key]: value as RangeFilter };
      }
    });
  };

  const removeColumnFilter = (key: string) => handleColumnFilterChange(key, key === "user" || key === "status" ? [] : key === "product" ? "" : {});
  const clearAllColumnFilters = () => COMMISSION_COLUMNS.forEach((c) => removeColumnFilter(c.key));

  // ── bulk actions ─────────────────────────────────────────────────────────
  const openAction = (
    status: CommissionStatus,
    scope: "selected" | "all-matching",
    ids?: string[],
  ) => {
    setAction({ status, scope, ids });
  };

  const actionItems = useMemo(() => {
    if (!action) return [];
    const ids = action.ids ?? (action.scope === "selected" ? selectedIds : null);
    if (ids) {
      const idSet = new Set(ids);
      return table.rows.filter((r) => idSet.has(r.id)) as Commission[];
    }
    return table.rows as Commission[];
  }, [action, selectedIds, table.rows]);

  const handleApplyAction = async ({
    paidOffDate,
    skipCancelledRemoved,
  }: {
    paidOffDate?: string;
    skipCancelledRemoved: boolean;
  }) => {
    if (!action) return;
    const { status, scope, ids } = action;
    const isIdBased = scope === "selected" || !!ids;

    const result = await dispatch({
      status,
      paidOffDate,
      ...(isIdBased
        ? {
            ids: ids ?? selectedIds ?? [],
            rows: table.rows,
          }
        : {
            filter: table.filterParams,
            excludedIds,
            excludeStatuses:
              skipCancelledRemoved && status === "paid" ? ["cancelled", "removed"] : [],
            confirmAll: !hasActiveFilters,
          }),
    });
    if (result) {
      setAction(null);
      table.clearSelection();
    }
  };

  const handleRowMarkPaid = (row: Commission) => {
    openAction("paid", "selected", [row.id]);
  };

  const exportNotes = useMemo(() => {
    const notes: string[] = [];
    if (table.selection.mode !== "none" && table.selectionCount > 0) {
      notes.push(`${table.selectionCount.toLocaleString()} selected lines only`);
    } else if (hasActiveFilters) {
      COMMISSION_COLUMNS.filter((c) => isColumnFilterActive(c, table.filterState)).forEach(
        (c) => {
          notes.push(
            `${c.label} filter active${c.key === "user" ? ` (${table.filterState.users.length} selected)` : ""}`,
          );
        },
      );
    }
    return notes;
  }, [table.filterState, table.selection, table.selectionCount, hasActiveFilters]);

  return (
    <div className="cmz">
      <div className="hidden md:block">
      <PageHeader
        totalItems={table.data?.pagination.totalItems ?? 0}
        dateBounds={table.dateBounds}
        aggregates={aggregates}
        isLoading={table.isLoading && !table.data}
      />

      <div className="cmz-card">
        {/* toolbar */}
        <div className="cmz-toolbar">
          <div className="cmz-search">
            <Search size={16} className="cmz-search-icon" />
            <input
              className="cmz-input"
              placeholder="Search orders, users, products…"
              value={table.searchInput}
              onChange={(e) => table.setSearchInput(e.target.value)}
              aria-label="Search all columns"
            />
            {table.searchInput && (
              <button
                className="cmz-btn cmz-btn-ghost cmz-btn-icon cmz-clear"
                onClick={() => table.setSearchInput("")}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <DateRangeButton
            value={table.filterState.date}
            onChange={(value) => handleColumnFilterChange("date", value)}
            anchor={table.dateBounds.maxCreatedAt}
          />

          <span className="spacer" />

          <button className="cmz-btn cmz-btn-outline" onClick={() => setShowUserTotals(true)}>
            <Users size={16} />
            <span className="cmz-hide-sm">User totals</span>
          </button>

          <BulkActionsPopover
            selectedCount={table.selectionCount}
            filteredCount={table.data?.aggregates.totalMatching ?? 0}
            hasUpdatePermission={canUpdateStatus}
            onOpenAction={openAction}
            onClearSelection={table.clearSelection}
          />

          <ExportPopover
            selectedIds={selectedIds}
            excludedIds={excludedIds}
            selectedCount={table.selectionCount}
            filteredCount={table.data?.aggregates.totalMatching ?? 0}
            visibleColumns={visibleColumns}
            filterParams={table.filterParams}
            notes={exportNotes}
            todayIso={todayIso()}
          />

          <ColumnsVisibilityPopover
            hiddenKeys={hiddenColumnKeys}
            onChange={setHiddenColumnKeys}
          />

          <button
            className="cmz-btn cmz-btn-outline"
            disabled={!hasActiveFilters && !table.sort.key}
            onClick={() => {
              table.resetFilters();
              table.setSort(EMPTY_SORT_STATE);
            }}
            title="Clear search, filters and sorting"
          >
            <RotateCcw size={16} />
            <span className="cmz-hide-sm">Reset</span>
          </button>
        </div>

        <SelectedRowsBar
          count={table.selectionCount}
          hiddenCount={hiddenSelectedCount}
          hasUpdatePermission={canUpdateStatus}
          onMarkPaid={() => openAction("paid", "selected")}
          onClear={table.clearSelection}
        />

        <FilterChips
          filters={table.filterState}
          sort={table.sort}
          userNameById={userNameById}
          onRemoveColumnFilter={removeColumnFilter}
          onRemoveSearch={() => table.setSearchInput("")}
          onRemoveSort={() => table.setSort(EMPTY_SORT_STATE)}
        />

        <DataTable
          rows={table.rows}
          isLoading={table.isLoading && table.rows.length === 0}
          visibleColumns={visibleColumns}
          filters={table.filterState}
          onFilterChange={handleColumnFilterChange}
          sort={table.sort}
          onSortChange={table.setSort}
          facets={{
            users: table.facets?.users ?? [],
            statusCounts,
          }}
          dateAnchor={table.dateBounds.maxCreatedAt}
          isRowSelected={table.isRowSelected}
          toggleRow={table.toggleRow}
          togglePageRows={table.togglePageRows}
          hasUpdatePermission={canUpdateStatus}
          onMarkPaid={handleRowMarkPaid}
          onReset={() => {
            table.resetFilters();
            table.setSort(EMPTY_SORT_STATE);
          }}
          hasActiveFilters={hasActiveFilters || !!table.sort.key}
        />

        <Pager
          page={table.page}
          totalPages={table.totalPages}
          pageSize={table.pageSize}
          totalItems={table.data?.pagination.totalItems ?? 0}
          onPageChange={table.setPage}
          onPageSizeChange={table.setPageSize}
        />
      </div>

      {table.error && (
        <div className="empty">
          <SearchX size={28} />
          <div>
            <b>Could not load commissions</b>
            <div>{table.error}</div>
          </div>
          <button className="cmz-btn cmz-btn-outline cmz-btn-sm" onClick={table.refresh}>
            Retry
          </button>
        </div>
      )}
      </div>

      <div className="md:hidden">
        <MobileCommissionList
          totalItems={table.data?.pagination.totalItems ?? 0}
          aggregates={aggregates}
          isHeaderLoading={table.isLoading && !table.data}
          rows={table.rows}
          isLoading={table.isLoading && table.rows.length === 0}
          error={table.error}
          onRetry={table.refresh}
          searchInput={table.searchInput}
          onSearchChange={table.setSearchInput}
          filters={table.filterState}
          onFilterChange={handleColumnFilterChange}
          onRemoveColumnFilter={removeColumnFilter}
          onRemoveSearch={() => table.setSearchInput("")}
          onClearAllFilters={clearAllColumnFilters}
          userNameById={userNameById}
          sort={table.sort}
          onSortChange={table.setSort}
          onRemoveSort={() => table.setSort(EMPTY_SORT_STATE)}
          facets={{
            users: table.facets?.users ?? [],
            statusCounts,
          }}
          dateAnchor={table.dateBounds.maxCreatedAt}
          hasActiveFilters={hasActiveFilters || !!table.sort.key}
          onReset={() => {
            table.resetFilters();
            table.setSort(EMPTY_SORT_STATE);
          }}
          isRowSelected={table.isRowSelected}
          toggleRow={table.toggleRow}
          hasUpdatePermission={canUpdateStatus}
          onMarkPaid={handleRowMarkPaid}
          selectionCount={table.selectionCount}
          filteredCount={table.data?.aggregates.totalMatching ?? 0}
          onOpenAction={openAction}
          onClearSelection={table.clearSelection}
          onShowUserTotals={() => setShowUserTotals(true)}
          exportProps={{
            selectedIds,
            excludedIds,
            selectedCount: table.selectionCount,
            filteredCount: table.data?.aggregates.totalMatching ?? 0,
            visibleColumns: COMMISSION_COLUMNS,
            filterParams: table.filterParams,
            notes: exportNotes,
            todayIso: todayIso(),
          }}
          page={table.page}
          totalPages={table.totalPages}
          pageSize={table.pageSize}
          onPageChange={table.setPage}
          onPageSizeChange={table.setPageSize}
        />
        <MobileSelectionBar
          count={table.selectionCount}
          hiddenCount={hiddenSelectedCount}
          hasUpdatePermission={canUpdateStatus}
          onMarkPaid={() => openAction("paid", "selected")}
          onClear={table.clearSelection}
        />
      </div>

      <ActionDialog
        open={action !== null}
        status={action?.status ?? "paid"}
        items={actionItems}
        allMatching={action?.scope === "all-matching"}
        allMatchingCount={table.data?.aggregates.totalMatching ?? 0}
        isBusy={isBusy}
        onClose={() => {
          setAction(null);
          // Cancel a single-row mark-paid that pre-selected the row.
          table.clearSelection();
        }}
        onApply={(options) => void handleApplyAction(options)}
      />

      <UserTotalsDialog
        open={showUserTotals}
        onClose={() => setShowUserTotals(false)}
        filteredUserTotals={table.facets?.userTotals ?? null}
        allUserTotals={allUserTotals}
        filteredStatusBreakdown={table.facets?.statuses ?? null}
        allStatusBreakdown={allStatusBreakdown}
        filteredRowCount={table.data?.aggregates.totalMatching ?? 0}
        allRowCount={allUserTotals?.reduce((s, e) => s + e.rows, 0) ?? 0}
        onPick={(userId) => {
          handleColumnFilterChange("user", [userId]);
          setShowUserTotals(false);
          toast.info(`Filtered to ${userNameById.get(userId) ?? userId}`);
        }}
      />
    </div>
  );
};

export default CommissionManagementPage;
