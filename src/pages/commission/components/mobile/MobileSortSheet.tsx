import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose,
} from "../../../../components/ui/drawer";
import { COMMISSION_COLUMNS } from "../../columns";
import type { SortState, ColumnKey } from "../../types";

interface MobileSortSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sort: SortState;
  onApply: (sort: SortState) => void;
}

/** Field + direction picker for the commission list (mobile). */
export function MobileSortSheet({ open, onOpenChange, sort, onApply }: MobileSortSheetProps) {
  const [field, setField] = useState<ColumnKey | null>(sort.key);
  const [dir, setDir] = useState<"asc" | "desc">(sort.dir ?? "desc");

  useEffect(() => {
    if (open) {
      setField(sort.key);
      setDir(sort.dir ?? "desc");
    }
  }, [open, sort.key, sort.dir]);

  const handleApply = () => {
    onApply(field ? { key: field, dir } : { key: null, dir: null });
    onOpenChange(false);
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[85vh]">
        <DrawerHeader className="flex flex-row items-start justify-between border-b border-border pb-3">
          <div>
            <DrawerTitle className="text-base font-semibold text-foreground">Sort</DrawerTitle>
            <DrawerDescription className="text-xs text-muted-foreground">
              Pick a field and direction
            </DrawerDescription>
          </div>
          <DrawerClose asChild>
            <button className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border bg-background text-muted-foreground">
              <X size={15} />
            </button>
          </DrawerClose>
        </DrawerHeader>

        <div className="space-y-4 overflow-y-auto px-3 py-3" style={{ maxHeight: "58vh" }}>
          <div className="flex items-center justify-between rounded-xl border border-border px-3 py-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Direction
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setDir("desc")}
                className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[12px] font-semibold ${
                  dir === "desc" ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
                }`}
              >
                <ArrowDown size={13} />
                Desc
              </button>
              <button
                onClick={() => setDir("asc")}
                className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[12px] font-semibold ${
                  dir === "asc" ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
                }`}
              >
                <ArrowUp size={13} />
                Asc
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <button
              onClick={() => setField(null)}
              className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-[13.5px] font-medium ${
                field === null ? "border-primary text-foreground" : "border-border text-muted-foreground"
              }`}
            >
              Default order
              {field === null && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
            </button>
            {COMMISSION_COLUMNS.map((column) => (
              <button
                key={column.key}
                onClick={() => setField(column.key)}
                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-[13.5px] font-medium ${
                  field === column.key ? "border-primary text-foreground" : "border-border text-muted-foreground"
                }`}
              >
                {column.label}
                {field === column.key && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
              </button>
            ))}
          </div>
        </div>

        <DrawerFooter className="border-t border-border pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <button
            onClick={handleApply}
            className="h-11 w-full rounded-xl bg-primary text-[13px] font-semibold text-primary-foreground active:bg-primary/90"
          >
            Apply sort
          </button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
