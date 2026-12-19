import type { CommissionTableQueryParams } from "../../api/commission";
import type { FilterState, SortState } from "./types";
import { columnByKey } from "./columns";

const rangeParam = (
  filters: FilterState,
  key: "order" | "price" | "pct" | "amount",
): Pick<
  CommissionTableQueryParams,
  "orderNumberMin" | "orderNumberMax" | "priceMin" | "priceMax" | "rateMin" | "rateMax" | "amountMin" | "amountMax"
> => {
  const range = filters[key];
  const out: Record<string, number> = {};
  const num = (v?: string) => {
    if (v === undefined || v === null || v === "") return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };
  const min = num(range.min);
  const max = num(range.max);
  if (min !== undefined) out[key === "order" ? "orderNumberMin" : key === "price" ? "priceMin" : key === "pct" ? "rateMin" : "amountMin"] = min;
  if (max !== undefined) out[key === "order" ? "orderNumberMax" : key === "price" ? "priceMax" : key === "pct" ? "rateMax" : "amountMax"] = max;
  return out as Pick<
    CommissionTableQueryParams,
    "orderNumberMin" | "orderNumberMax" | "priceMin" | "priceMax" | "rateMin" | "rateMax" | "amountMin" | "amountMax"
  >;
};

/**
 * Serialize the UI filter/sort state into the backend query contract.
 * Filter-only (no pagination) — also used for export and filter-based bulk.
 */
export const serializeFilters = (
  filters: FilterState,
  sort: SortState = { key: null, dir: null },
): Omit<
  CommissionTableQueryParams,
  "page" | "limit" | "sortBy" | "sortOrder" | "includeFacets"
> => {
  const params: CommissionTableQueryParams = {};

  const search = filters.search.trim();
  if (search) params.search = search;

  if (filters.users.length > 0) params.users = filters.users.join(",");
  if (filters.statuses.length > 0) params.statuses = filters.statuses.join(",");

  Object.assign(params, rangeParam(filters, "order"));
  Object.assign(params, rangeParam(filters, "price"));
  Object.assign(params, rangeParam(filters, "pct"));
  Object.assign(params, rangeParam(filters, "amount"));

  const product = filters.product.trim();
  if (product) params.product = product;

  if (filters.date.from) params.startDate = filters.date.from;
  if (filters.date.to) params.endDate = filters.date.to;
  if (filters.paid.from) params.paidOffStartDate = filters.paid.from;
  if (filters.paid.to) params.paidOffEndDate = filters.paid.to;

  if (sort.key && sort.dir) {
    params.sortBy = columnByKey(sort.key).sortKey;
    params.sortOrder = sort.dir;
  }

  return params;
};

/** Stable key for effect dependencies — changes whenever a refetch is needed. */
export const filtersKey = (
  filters: FilterState,
  sort: SortState,
  pageSize: number,
): string => JSON.stringify({ ...serializeFilters(filters, sort), pageSize });

export const isFilterStateActive = (filters: FilterState, sort: SortState): boolean => {
  const serialized = serializeFilters(filters, sort);
  return Object.keys(serialized).length > 0;
};
