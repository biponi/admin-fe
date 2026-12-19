import { X } from "lucide-react";
import type { FilterState, SortState } from "../types";
import { COMMISSION_COLUMNS, columnFilterChipText, sortChipText, isColumnFilterActive } from "../columns";

interface FilterChipsProps {
  filters: FilterState;
  sort: SortState;
  userNameById: Map<string, string>;
  onRemoveColumnFilter: (key: string) => void;
  onRemoveSearch: () => void;
  onRemoveSort: () => void;
}

/** Active search / column-filter / sort chips, each individually removable. */
export function FilterChips({
  filters,
  sort,
  userNameById,
  onRemoveColumnFilter,
  onRemoveSearch,
  onRemoveSort,
}: FilterChipsProps) {
  const search = filters.search.trim();
  const activeColumns = COMMISSION_COLUMNS.filter((c) => isColumnFilterActive(c, filters));
  const sortText = sortChipText(sort);

  if (!search && activeColumns.length === 0 && !sortText) return null;

  return (
    <div className="cmz-chips">
      {search && (
        <span className="chip">
          <span>Search: “{search}”</span>
          <button onClick={onRemoveSearch} aria-label="Remove search">
            <X size={12} />
          </button>
        </span>
      )}
      {activeColumns.map((column) => (
        <span key={column.key} className="chip">
          <span>{columnFilterChipText(column, filters, userNameById)}</span>
          <button
            onClick={() => onRemoveColumnFilter(column.key)}
            aria-label={`Remove ${column.label} filter`}
          >
            <X size={12} />
          </button>
        </span>
      ))}
      {sortText && (
        <span className="chip">
          <span>{sortText}</span>
          <button onClick={onRemoveSort} aria-label="Remove sorting">
            <X size={12} />
          </button>
        </span>
      )}
    </div>
  );
}
