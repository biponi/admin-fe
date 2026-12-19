import { useEffect, useState } from "react";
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
import type { CommissionFacets } from "../../../api/commission";

interface UserTotalsDialogProps {
  open: boolean;
  onClose: () => void;
  /** Per-user totals for the current filtered set (from the list response). */
  filteredUserTotals: CommissionFacets["userTotals"] | null;
  /** Per-user totals for the whole dataset (mount-time /facets call). */
  allUserTotals: CommissionFacets["userTotals"] | null;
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

/**
 * Per-user rows/amount/share table. Clicking a user filters the table to that
 * user. Scope toggle: current filtered set vs the whole dataset.
 */
export function UserTotalsDialog({
  open,
  onClose,
  filteredUserTotals,
  allUserTotals,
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

  return (
    <Dialog open={open} onOpenChange={(next) => (!next ? onClose() : undefined)}>
      <DialogContent className="cmz-dialog flex max-h-[85vh] flex-col sm:max-w-xl">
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

        <div className="min-h-0 flex-1 overflow-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead className="text-right">Rows</TableHead>
                <TableHead className="text-right">Amount</TableHead>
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

        <DialogFooter>
          <Button onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
