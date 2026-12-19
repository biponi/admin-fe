import { useEffect, useMemo, useState } from "react";
import { Pie, PieChart } from "recharts";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "../../../components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { Avatar, AvatarFallback } from "../../../components/ui/avatar";
import { Progress } from "../../../components/ui/progress";
import { Button } from "../../../components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "../../../components/ui/chart";
import type { CommissionFacets, CommissionStatus } from "../../../api/commission";
import { STATUS_LABELS } from "../types";

interface UserTotalsDialogProps {
  open: boolean;
  onClose: () => void;
  /** Per-user totals for the current filtered set (from the list response). */
  filteredUserTotals: CommissionFacets["userTotals"] | null;
  /** Per-user totals for the whole dataset (mount-time /facets call). */
  allUserTotals: CommissionFacets["userTotals"] | null;
  /** Status breakdown for the current filtered set. */
  filteredStatusBreakdown: CommissionFacets["statuses"] | null;
  /** Status breakdown for the whole dataset (mount-time /facets call). */
  allStatusBreakdown: CommissionFacets["statuses"] | null;
  filteredRowCount: number;
  allRowCount: number;
  onPick: (userId: string) => void;
}

const money = (n: number) =>
  n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";

const STATUS_ORDER: CommissionStatus[] = [
  "pending",
  "unpaid",
  "paid",
  "hold",
  "cancelled",
  "removed",
];

const STATUS_COLORS: Record<CommissionStatus, string> = {
  pending: "#f59e0b",
  unpaid: "#3b82f6",
  paid: "#10b981",
  hold: "#8b5cf6",
  cancelled: "#ef4444",
  removed: "#71717a",
};

const statusChartConfig: ChartConfig = Object.fromEntries(
  STATUS_ORDER.map((status) => [status, { label: STATUS_LABELS[status], color: STATUS_COLORS[status] }]),
);

/**
 * Per-user rows/amount/share table plus an overall status breakdown chart.
 * Clicking a user filters the table to that user. Scope toggle (current
 * filtered set vs the whole dataset) drives both the table and the chart.
 */
export function UserTotalsDialog({
  open,
  onClose,
  filteredUserTotals,
  allUserTotals,
  filteredStatusBreakdown,
  allStatusBreakdown,
  filteredRowCount,
  allRowCount,
  onPick,
}: UserTotalsDialogProps) {
  const [scope, setScope] = useState<"filtered" | "all">("filtered");

  useEffect(() => {
    if (open) setScope("filtered");
  }, [open]);

  const src = scope === "filtered" ? filteredUserTotals : allUserTotals;
  const list = src ?? [];
  const total = list.reduce((s, e) => s + e.amount, 0);
  const max = list.length > 0 ? Math.max(...list.map((e) => e.amount)) : 1;
  const rowCount = scope === "filtered" ? filteredRowCount : allRowCount;

  const statusSrc = scope === "filtered" ? filteredStatusBreakdown : allStatusBreakdown;
  const statusData = useMemo(() => {
    const byStatus = new Map((statusSrc ?? []).map((s) => [s.status, s]));
    const totalAmount = (statusSrc ?? []).reduce((s, e) => s + e.totalAmount, 0);
    return STATUS_ORDER.map((status) => {
      const entry = byStatus.get(status);
      const amount = entry?.totalAmount ?? 0;
      return {
        status,
        name: STATUS_LABELS[status],
        value: amount,
        count: entry?.count ?? 0,
        percentage: totalAmount > 0 ? Math.round((amount / totalAmount) * 1000) / 10 : 0,
        fill: STATUS_COLORS[status],
      };
    });
  }, [statusSrc]);
  const hasStatusData = statusData.some((s) => s.count > 0);

  return (
    <Dialog open={open} onOpenChange={(next) => (!next ? onClose() : undefined)}>
      <DialogContent className="cmz-dialog flex max-h-[85vh] flex-col sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Total amount by user</DialogTitle>
          <DialogDescription>
            {list.length.toLocaleString()} distinct {list.length === 1 ? "user" : "users"} across{" "}
            {rowCount.toLocaleString()} commission {rowCount === 1 ? "line" : "lines"}. Select a
            user to filter the table.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={scope} onValueChange={(v) => setScope(v as "filtered" | "all")}>
          <TabsList>
            <TabsTrigger value="filtered">Matching rows</TabsTrigger>
            <TabsTrigger value="all">All rows</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
          <div className="rounded-md border p-3">
            <h3 className="mb-2 text-sm font-semibold">Status breakdown</h3>
            {hasStatusData ? (
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <ChartContainer config={statusChartConfig} className="aspect-square w-full max-w-[150px] shrink-0">
                  <PieChart>
                    <ChartTooltip
                      cursor={false}
                      content={
                        <ChartTooltipContent
                          hideLabel
                          formatter={(value, name, _item, _index, payload: any) => (
                            <span>
                              {name}: {money(Number(value))} ({payload?.percentage ?? 0}%)
                            </span>
                          )}
                        />
                      }
                    />
                    <Pie
                      data={statusData.filter((s) => s.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={42}
                      outerRadius={68}
                      paddingAngle={2}
                      strokeWidth={2}
                      isAnimationActive={false}
                    />
                  </PieChart>
                </ChartContainer>
                <div className="flex w-full flex-1 flex-col gap-1.5">
                  {statusData.map((s) => (
                    <div key={s.status} className="flex items-center justify-between gap-3 text-xs">
                      <span className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ background: s.fill }}
                        />
                        <span className="whitespace-nowrap">{s.name}</span>
                      </span>
                      <span className="shrink-0 font-mono tabular-nums text-muted-foreground">
                        {s.percentage}% · {s.count.toLocaleString()} · {money(s.value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-center text-sm text-muted-foreground">No rows to break down.</p>
            )}
          </div>

          <div className="overflow-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead className="text-right">Rows</TableHead>
                  <TableHead className="text-right">Unpaid</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="w-28">Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((entry) => (
                  <TableRow
                    key={entry.userId}
                    className="cursor-pointer"
                    onClick={() => onPick(entry.userId)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className="text-[11px] font-medium">
                            {initials(entry.userName)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate font-medium">{entry.userName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {entry.rows.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {money(entry.unpaidAmount)}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {money(entry.paidAmount)}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {money(entry.amount)}
                    </TableCell>
                    <TableCell>
                      <Progress value={Math.max(2, (entry.amount / max) * 100)} className="h-1.5" />
                    </TableCell>
                  </TableRow>
                ))}
                {list.length > 0 && (
                  <TableRow className="bg-muted/50 font-semibold hover:bg-muted/50">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {rowCount.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {money(list.reduce((s, e) => s + e.unpaidAmount, 0))}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {money(list.reduce((s, e) => s + e.paidAmount, 0))}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {money(total)}
                    </TableCell>
                    <TableCell />
                  </TableRow>
                )}
              </TableBody>
            </Table>
            {list.length === 0 && (
              <div className="p-6 text-center text-sm text-muted-foreground">No rows to total.</div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
