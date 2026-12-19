import type { CommissionStatus } from "../../api/commission";

export type { CommissionStatus };

export type ColumnKey =
  | "order"
  | "user"
  | "product"
  | "price"
  | "pct"
  | "amount"
  | "status"
  | "date"
  | "paid";

export type ColumnType = "number" | "text" | "select" | "date";

export interface RangeFilter {
  min?: string;
  max?: string;
}

export interface DateRangeFilter {
  from?: string;
  to?: string;
}

export interface FilterState {
  search: string;
  users: string[];
  statuses: CommissionStatus[];
  order: RangeFilter;
  price: RangeFilter;
  pct: RangeFilter;
  amount: RangeFilter;
  product: string;
  date: DateRangeFilter;
  paid: DateRangeFilter;
}

export interface SortState {
  key: ColumnKey | null;
  dir: "asc" | "desc" | null;
}

export interface SelectionState {
  mode: "none" | "ids" | "all-matching";
  ids: Set<string>;
  excludedIds: Set<string>;
}

export const EMPTY_FILTER_STATE: FilterState = {
  search: "",
  users: [],
  statuses: [],
  order: {},
  price: {},
  pct: {},
  amount: {},
  product: "",
  date: {},
  paid: {},
};

export const EMPTY_SORT_STATE: SortState = { key: null, dir: null };

export const EMPTY_SELECTION: SelectionState = {
  mode: "none",
  ids: new Set(),
  excludedIds: new Set(),
};

export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export const STATUS_LABELS: Record<CommissionStatus, string> = {
  pending: "Pending",
  unpaid: "Unpaid",
  paid: "Paid",
  hold: "Hold",
  cancelled: "Cancelled",
  removed: "Removed",
};

export const STATUS_LABEL_TO_KEY = Object.fromEntries(
  Object.entries(STATUS_LABELS).map(([key, label]) => [label, key]),
) as Record<string, CommissionStatus>;
