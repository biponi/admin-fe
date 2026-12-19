import type { FilteredSetAggregates } from "../../../api/commission";

interface PageHeaderProps {
  totalItems: number;
  dateBounds: { minCreatedAt: string | null; maxCreatedAt: string | null };
  aggregates: FilteredSetAggregates | null;
  isLoading: boolean;
}

const fmtDate = (iso: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const money = (n: number) =>
  n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function PageHeader({ totalItems, dateBounds, aggregates, isLoading }: PageHeaderProps) {
  const minDate = fmtDate(dateBounds.minCreatedAt);
  const maxDate = fmtDate(dateBounds.maxCreatedAt);

  return (
    <div className="cmz-head">
      <div>
        <h1>Commissions</h1>
        <p className="sub">
          {totalItems.toLocaleString()} commission lines
          {minDate && maxDate ? `, ${minDate} to ${maxDate}` : ""}
        </p>
      </div>
      <div className="cmz-stats">
        <div className="cmz-stat">
          <span>Matching rows</span>
          <b>{isLoading ? "…" : (aggregates?.totalMatching ?? 0).toLocaleString()}</b>
        </div>
        <div className="cmz-stat">
          <span>Distinct users</span>
          <b>{isLoading ? "…" : (aggregates?.distinctUsers ?? 0).toLocaleString()}</b>
        </div>
        <div className="cmz-stat">
          <span>Total amount</span>
          <b>{isLoading ? "…" : money(aggregates?.totalAmount ?? 0)}</b>
        </div>
      </div>
    </div>
  );
}
