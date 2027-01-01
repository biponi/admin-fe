// Mobile category filter drawer — extracted from productList.tsx so it shares
// the same themed shell as the status/sort/meta sheets.
import { Search, Check, X, FolderTree } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose,
} from "../../../components/ui/drawer";
import { Button } from "../../../components/ui/button";
import { useState } from "react";

interface CategoryOption {
  id: string;
  name: string;
  totalProducts?: number;
}

interface MobileCategoryDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: CategoryOption[];
  selectedCategory: string;
  onSelect: (categoryId: string) => void;
}

export function MobileCategoryDrawer({
  open,
  onOpenChange,
  categories,
  selectedCategory,
  onSelect,
}: MobileCategoryDrawerProps) {
  const [query, setQuery] = useState("");

  const handleSelect = (id: string) => {
    onSelect(id);
    onOpenChange(false);
  };

  const filtered = query.trim()
    ? categories.filter((cat) =>
        cat.name.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : categories;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[80vh]">
        <DrawerHeader className="flex flex-row items-start justify-between gap-3 border-b border-border/80 pb-4">
          <div className="min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Filter
            </span>
            <DrawerTitle className="text-base font-semibold text-[#141413]">
              Category
            </DrawerTitle>
            <DrawerDescription className="mt-0.5 text-xs text-muted-foreground">
              {categories.length} categories
            </DrawerDescription>
          </div>
          <DrawerClose asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 shrink-0 rounded-md border border-border bg-background p-0 text-muted-foreground hover:text-[#141413]"
            >
              <X className="h-4 w-4" />
            </Button>
          </DrawerClose>
        </DrawerHeader>

        {/* Search within categories */}
        {categories.length > 6 && (
          <div className="border-b border-border/80 bg-background px-4 py-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search categories…"
                className="h-10 w-full rounded-md border border-border bg-background pl-8 pr-3 text-[13px] text-[#141413] outline-none transition-colors placeholder:text-muted-foreground focus:border-[#141413]"
              />
            </div>
          </div>
        )}

        <div
          className="overflow-y-auto bg-background px-3 py-3"
          style={{ maxHeight: "48vh" }}
        >
          <div className="space-y-1.5">
            {/* All categories */}
            <button
              onClick={() => handleSelect("")}
              className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-3 text-[13px] font-medium transition-colors ${
                !selectedCategory
                  ? "border-[#141413] bg-background text-[#141413]"
                  : "border-border bg-background text-muted-foreground active:bg-muted"
              }`}
            >
              <span className="flex items-center gap-3">
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    !selectedCategory
                      ? "border-[#141413] bg-[#141413] text-white"
                      : "border-border"
                  }`}
                >
                  {!selectedCategory && (
                    <Check className="h-3 w-3" strokeWidth={3} />
                  )}
                </span>
                All categories
              </span>
            </button>

            {filtered.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => handleSelect(cat.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-3 text-[13px] font-medium transition-colors ${
                    isSelected
                      ? "border-[#141413] bg-background text-[#141413]"
                      : "border-border bg-background text-muted-foreground active:bg-muted"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? "border-[#141413] bg-[#141413] text-white"
                          : "border-border"
                      }`}
                    >
                      {isSelected && (
                        <Check className="h-3 w-3" strokeWidth={3} />
                      )}
                    </span>
                    <span className="truncate">{cat.name}</span>
                  </span>
                  {!!cat.totalProducts && cat.totalProducts > 0 && (
                    <span className="shrink-0 rounded-md border border-border bg-background px-1.5 py-px text-[11px] font-semibold text-muted-foreground">
                      {cat.totalProducts}
                    </span>
                  )}
                </button>
              );
            })}

            {filtered.length === 0 && (
              <div className="flex flex-col items-center gap-2 py-10">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted">
                  <FolderTree className="h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-[13px] text-muted-foreground">
                  No categories match "{query}"
                </p>
              </div>
            )}
          </div>
        </div>

        <DrawerFooter className="border-t border-border/80 bg-background pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <DrawerClose asChild>
            <Button className="h-11 w-full rounded-xl bg-[#141413] text-[13px] font-semibold text-white hover:bg-[#2a2a2a]">
              Done
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
