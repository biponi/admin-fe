import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getCommissionTable,
  getCommissionFacets,
  type Commission,
  type CommissionTableResponse,
  type CommissionFacets,
} from "../../../api/commission";
import type {
  FilterState,
  SelectionState,
  SortState,
} from "../types";
import { EMPTY_FILTER_STATE, EMPTY_SELECTION, EMPTY_SORT_STATE, PAGE_SIZE_OPTIONS } from "../types";
import { filtersKey, serializeFilters } from "../queryParams";
import { useDebouncedValue } from "./useDebouncedValue";

export interface UseCommissionTableResult {
  data: CommissionTableResponse | null;
  rows: Commission[];
  isLoading: boolean;
  error: string | null;
  /** Dataset-wide date bounds (fetched once on mount, unfiltered). */
  dateBounds: { minCreatedAt: string | null; maxCreatedAt: string | null };
  /** Facets for the current filtered set (users/statuses/userTotals). */
  facets: CommissionTableResponse["facets"] | null;
  filterState: FilterState;
  setFilterState: (updater: (prev: FilterState) => FilterState) => void;
  resetFilters: () => void;
  searchInput: string;
  setSearchInput: (value: string) => void;
  sort: SortState;
  setSort: (sort: SortState) => void;
  page: number;
  setPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  totalPages: number;
  selection: SelectionState;
  selectionCount: number;
  isRowSelected: (id: string) => boolean;
  toggleRow: (id: string) => void;
  togglePageRows: (ids: string[]) => void;
  selectAllMatching: () => void;
  clearSelection: () => void;
  /** Current filter params without pagination — for export and filter-based bulk. */
  filterParams: ReturnType<typeof serializeFilters>;
  refresh: () => void;
}

export function useCommissionTable(): UseCommissionTableResult {
  const [filterState, setFilterStateInternal] = useState<FilterState>(
    EMPTY_FILTER_STATE,
  );
  const [searchInput, setSearchInput] = useState("");
  const [sort, setSort] = useState<SortState>(EMPTY_SORT_STATE);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[1]);
  const [selection, setSelection] = useState<SelectionState>({
    ...EMPTY_SELECTION,
    ids: new Set(),
    excludedIds: new Set(),
  });
  const [data, setData] = useState<CommissionTableResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateBounds, setDateBounds] = useState<{
    minCreatedAt: string | null;
    maxCreatedAt: string | null;
  }>({ minCreatedAt: null, maxCreatedAt: null });
  const [reloadToken, setReloadToken] = useState(0);

  const requestSeq = useRef(0);

  // Debounce the search box into the filter state.
  const debouncedSearch = useDebouncedValue(searchInput, 400);
  useEffect(() => {
    setFilterStateInternal((prev) =>
      prev.search === debouncedSearch ? prev : { ...prev, search: debouncedSearch },
    );
  }, [debouncedSearch]);

  const setFilterState = useCallback(
    (updater: (prev: FilterState) => FilterState) => {
      setFilterStateInternal(updater);
    },
    [],
  );

  const resetFilters = useCallback(() => {
    setSearchInput("");
    setFilterStateInternal(EMPTY_FILTER_STATE);
    setSort(EMPTY_SORT_STATE);
  }, []);

  const filterParams = useMemo(
    () => serializeFilters(filterState, sort),
    [filterState, sort],
  );

  const serializedKey = useMemo(
    () => filtersKey(filterState, sort, pageSize),
    [filterState, sort, pageSize],
  );

  // Any filter/sort/page-size change goes back to the first page.
  useEffect(() => {
    setPage(0);
  }, [serializedKey]);

  // Main fetch — sequence guard drops out-of-order responses.
  useEffect(() => {
    const seq = ++requestSeq.current;
    setIsLoading(true);
    getCommissionTable({
      ...serializeFilters(filterState, sort),
      page: page + 1, // backend is 1-based
      limit: pageSize,
      includeFacets: "true",
    })
      .then((result) => {
        if (seq !== requestSeq.current) return;
        if (result.success && result.data) {
          setData(result.data);
          setError(null);
        } else {
          setError(result.error ?? "Failed to load commissions");
        }
      })
      .finally(() => {
        if (seq === requestSeq.current) setIsLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serializedKey, page, reloadToken]);

  // Dataset-wide date bounds for the header subtitle and date presets.
  useEffect(() => {
    getCommissionFacets({}).then((result) => {
      if (result.success && result.data?.dateBounds) {
        setDateBounds(result.data.dateBounds);
      }
    });
  }, [reloadToken]);

  const refresh = useCallback(() => setReloadToken((t) => t + 1), []);

  const rows = data?.commissions ?? [];
  const totalItems = data?.pagination.totalItems ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  // ── selection ────────────────────────────────────────────────────────────
  const isRowSelected = useCallback(
    (id: string) =>
      selection.mode === "all-matching"
        ? !selection.excludedIds.has(id)
        : selection.ids.has(id),
    [selection],
  );

  const selectionCount =
    selection.mode === "all-matching"
      ? Math.max(0, totalItems - selection.excludedIds.size)
      : selection.ids.size;

  const toggleRow = useCallback(
    (id: string) => {
      setSelection((prev) => {
        if (prev.mode === "all-matching") {
          const excludedIds = new Set(prev.excludedIds);
          if (excludedIds.has(id)) excludedIds.delete(id);
          else excludedIds.add(id);
          return { ...prev, excludedIds };
        }
        const ids = new Set(prev.ids);
        if (ids.has(id)) ids.delete(id);
        else ids.add(id);
        return { mode: ids.size > 0 ? "ids" : "none", ids, excludedIds: new Set() };
      });
    },
    [],
  );

  const togglePageRows = useCallback((ids: string[]) => {
    setSelection((prev) => {
      const pageAll =
        ids.length > 0 &&
        (prev.mode === "all-matching"
          ? ids.every((id) => !prev.excludedIds.has(id))
          : ids.every((id) => prev.ids.has(id)));
      if (prev.mode === "all-matching") {
        const excludedIds = new Set(prev.excludedIds);
        ids.forEach((id) => (pageAll ? excludedIds.add(id) : excludedIds.delete(id)));
        return { ...prev, excludedIds };
      }
      const next = new Set(prev.ids);
      ids.forEach((id) => (pageAll ? next.delete(id) : next.add(id)));
      return { mode: next.size > 0 ? "ids" : "none", ids: next, excludedIds: new Set() };
    });
  }, []);

  const selectAllMatching = useCallback(() => {
    setSelection({ mode: "all-matching", ids: new Set(), excludedIds: new Set() });
  }, []);

  const clearSelection = useCallback(() => {
    setSelection({ mode: "none", ids: new Set(), excludedIds: new Set() });
  }, []);

  return {
    data,
    rows,
    isLoading,
    error,
    dateBounds,
    facets: data?.facets ?? null,
    filterState,
    setFilterState,
    resetFilters,
    searchInput,
    setSearchInput,
    sort,
    setSort,
    page,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    selection,
    selectionCount,
    isRowSelected,
    toggleRow,
    togglePageRows,
    selectAllMatching,
    clearSelection,
    filterParams,
    refresh,
  };
}
