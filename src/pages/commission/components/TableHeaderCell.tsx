import { useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Filter } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/popover";
import type { FilterState, SortState } from "../types";
import { SORT_LABELS, isColumnFilterActive, type ColumnDef } from "../columns";
import {
  DateFilterBody,
  NumberFilterBody,
  SelectFilterBody,
  TextFilterBody,
  statusOptions,
} from "./FilterBodies";
import { StatusBadge } from "./StatusBadge";
import { STATUS_LABELS, type CommissionStatus } from "../types";

interface SelectFacetOptions {
  users: Array<{ userId: string; userName: string; count: number }>;
  statusCounts: Record<string, number>;
}

interface TableHeaderCellProps {
  column: ColumnDef;
  filters: FilterState;
  onFilterChange: (value: unknown) => void;
  sort: SortState;
  onSortChange: (sort: SortState) => void;
  facets?: SelectFacetOptions;
  dateAnchor?: string | null;
}

/** Filter footer: clear + done (closes the popover). */
function FilterFooter({
  active,
  onClear,
  onDone,
}: {
  active: boolean;
  onClear: () => void;
  onDone: () => void;
}) {
  return (
    <div className="sec">
      <div className="foot">
        <button className="cmz-btn cmz-btn-ghost cmz-btn-sm" disabled={!active} onClick={onClear}>
          Clear filter
        </button>
        <button className="cmz-btn cmz-btn-primary cmz-btn-sm" onClick={onDone}>
          Done
        </button>
      </div>
    </div>
  );
}

export function TableHeaderCell({
  column,
  filters,
  onFilterChange,
  sort,
  onSortChange,
  facets,
  dateAnchor,
}: TableHeaderCellProps) {
  const [open, setOpen] = useState(false);
  const dir = sort.key === column.key ? sort.dir : null;
  const filterActive = isColumnFilterActive(column, filters);

  const cycleSort = () => {
    if (!dir) onSortChange({ key: column.key, dir: "asc" });
    else if (dir === "asc") onSortChange({ key: column.key, dir: "desc" });
    else onSortChange({ key: null, dir: null });
  };

  const setSortDir = (next: "asc" | "desc") => {
    onSortChange(dir === next ? { key: null, dir: null } : { key: column.key, dir: next });
  };

  const SortIcon = dir === "asc" ? ArrowUp : dir === "desc" ? ArrowDown : ArrowUpDown;
  const sortLabels = SORT_LABELS[column.type];

  const toggleUser = (value: string) => {
    onFilterChange(
      filters.users.includes(value)
        ? filters.users.filter((u) => u !== value)
        : [...filters.users, value],
    );
  };

  const toggleStatus = (value: string) => {
    onFilterChange(
      filters.statuses.includes(value as CommissionStatus)
        ? filters.statuses.filter((s) => s !== value)
        : [...filters.statuses, value as CommissionStatus],
    );
  };

  const renderFilterBody = () => {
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
            onChange={onFilterChange}
          />
        );
      case "date":
      case "paid":
        return (
          <DateFilterBody
            value={column.key === "date" ? filters.date : filters.paid}
            onChange={onFilterChange}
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
          <NumberFilterBody value={range} column={column} onChange={onFilterChange} />
        );
      }
    }
  };

  const clearFilter = () => {
    switch (column.key) {
      case "user":
      case "status":
        return onFilterChange([]);
      case "product":
        return onFilterChange("");
      case "date":
      case "paid":
      default:
        return onFilterChange({});
    }
  };

  return (
    <th className={column.align ?? ""}>
      <div className="th-in">
        <button
          className={`th-btn${dir ? " on" : ""}`}
          onClick={cycleSort}
          title={`Sort by ${column.label}`}
        >
          {column.label}
          <SortIcon size={14} />
        </button>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button
              className={`cmz-btn cmz-btn-ghost cmz-btn-icon th-filter${
                dir || filterActive ? " on" : ""
              }`}
              aria-label={`Sort and filter ${column.label}`}
            >
              <Filter size={15} />
            </button>
          </PopoverTrigger>
          <PopoverContent
            className={`cmz-pop p-0${column.type === "date" ? " cmz-pop-date" : ""}`}
            align="end"
            sideOffset={6}
            style={{ width: column.type === "date" ? 440 : 272 }}
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
            <div className="sec">
              <span className="lbl">Sort</span>
              <div className="sortbtns">
                <button
                  className={`cmz-btn cmz-btn-outline${dir === "asc" ? " on" : ""}`}
                  onClick={() => setSortDir("asc")}
                >
                  <ArrowUp size={14} />
                  {sortLabels[0]}
                </button>
                <button
                  className={`cmz-btn cmz-btn-outline${dir === "desc" ? " on" : ""}`}
                  onClick={() => setSortDir("desc")}
                >
                  <ArrowDown size={14} />
                  {sortLabels[1]}
                </button>
              </div>
            </div>
            {renderFilterBody()}
            <FilterFooter
              active={filterActive}
              onClear={clearFilter}
              onDone={() => setOpen(false)}
            />
          </PopoverContent>
        </Popover>
      </div>
    </th>
  );
}
