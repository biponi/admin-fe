// ============================================
// FILE: components/reports/ProductPerformanceCard.tsx
// ============================================
import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "../../components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  List,
  Loader2,
  Package,
} from "lucide-react";
import useRoleCheck from "../auth/hooks/useRoleCheck";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../components/ui/empty";
import { listContainer, listItem } from "./animations";

const LIMIT_OPTIONS = [10, 20, 50, 100];

interface ProductPerformanceCardProps {
  data: any;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onDownload: () => void;
  isLoadingPage?: boolean;
}

/** Scrollable 2-column product grid; dims + spins while a page fetch is in flight. */
const ProductGrid = ({
  products,
  emptyTitle,
  isLoading,
}: {
  products: any[];
  emptyTitle: string;
  isLoading: boolean;
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [products]);

  return (
    <div className='relative'>
      <motion.div
        ref={scrollRef}
        variants={listContainer}
        initial='hidden'
        animate='visible'
        className={`grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto transition-opacity duration-200 ${
          isLoading ? "opacity-40 pointer-events-none" : ""
        }`}>
        {products?.length === 0 && <EmptyMuted title={emptyTitle} />}
        {products?.map((product: any, index: number) => (
          <motion.div
            key={index}
            variants={listItem}
            className='flex items-center gap-4 p-4 border border-border/60 rounded-xl hover:bg-muted hover:border-border hover:shadow-sm transition-all'>
            {product.thumbnail ? (
              <img
                src={product.thumbnail}
                alt={product.productName}
                className='w-16 h-16 object-cover rounded-lg shrink-0'
              />
            ) : (
              <div className='w-16 h-16 bg-muted rounded-lg flex items-center justify-center shrink-0'>
                <Package className='h-8 w-8 text-muted-foreground' />
              </div>
            )}
            <div className='flex-1 min-w-0'>
              <p className='font-medium text-foreground truncate'>
                {product.productName}
              </p>
              <p className='text-sm text-muted-foreground mt-1 truncate'>
                {product.totalUnitsSold} units sold · {product.orderCount}{" "}
                orders
              </p>
            </div>
            <div className='text-right shrink-0'>
              <p className='font-bold text-lg text-foreground'>
                {formatCurrencyStatic(product.totalRevenue)}
              </p>
              <p className='text-sm text-muted-foreground'>
                Avg: {formatCurrencyStatic(product.averageUnitPrice)}
              </p>
            </div>
          </motion.div>
        ))}
      </motion.div>
      {isLoading && (
        <div className='absolute inset-0 flex items-center justify-center'>
          <Loader2 className='h-6 w-6 animate-spin text-indigo-600' />
        </div>
      )}
    </div>
  );
};

const formatCurrencyStatic = (amount: number) => {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    minimumFractionDigits: 0,
  }).format(amount);
};

export function EmptyMuted({ title = "" }: { title?: string }) {
  return (
    <Empty className='h-full bg-muted/40'>
      <EmptyHeader>
        <EmptyMedia variant='icon'>
          <List />
        </EmptyMedia>
        <EmptyTitle>No {title} Orders Yet</EmptyTitle>
        <EmptyDescription>
          You&apos;re all caught up. New {title} orders will appear here.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

const ProductPerformanceCard: React.FC<ProductPerformanceCardProps> = ({
  data,
  page,
  limit,
  onPageChange,
  onLimitChange,
  onDownload,
  isLoadingPage,
}) => {
  const [metric, setMetric] = useState<"order" | "return">("order");

  const pagination =
    metric === "order" ? data?.order?.pagination : data?.return?.pagination;

  return (
    <div className='bg-background rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden'>
      {/* Header */}
      <div className='p-4 md:p-5 border-b border-border'>
        <div className='flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3'>
          <div className='flex items-center gap-3'>
            <div className='w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center shrink-0'>
              <Package className='h-4.5 w-4.5 text-amber-600' />
            </div>
            <div>
              <h3 className='text-lg font-semibold text-foreground'>
                Product Performance
              </h3>
              <p className='text-sm text-muted-foreground mt-1'>
                Top performing products by sales
              </p>
            </div>
          </div>
          <div className='flex flex-wrap gap-2 gap-y-2'>
            <div className='inline-flex items-center bg-muted p-1 rounded-lg'>
              <Button
                variant={metric === "order" ? "default" : "ghost"}
                onClick={() => setMetric("order")}
                size='sm'
                className={`rounded-md transition-all duration-200 ${
                  metric === "order"
                    ? "bg-background shadow-sm text-indigo-600"
                    : "hover:bg-white/50 text-muted-foreground"
                }`}>
                Order
              </Button>
              <Button
                variant={metric === "return" ? "default" : "ghost"}
                onClick={() => setMetric("return")}
                size='sm'
                className={`rounded-md transition-all duration-200 ${
                  metric === "return"
                    ? "bg-background shadow-sm text-indigo-600"
                    : "hover:bg-white/50 text-muted-foreground"
                }`}>
                Returns
              </Button>
            </div>
            {useRoleCheck().hasRequiredPermission("Report", "download") && (
              <button
                onClick={onDownload}
                className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted-foreground bg-background border border-border rounded-lg hover:bg-muted transition-colors'>
                <Download className='h-3.5 w-3.5' />
                Download
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className='p-4 md:p-5'>
        {metric === "order" ? (
          <ProductGrid
            products={data?.order.products}
            emptyTitle=''
            isLoading={!!isLoadingPage}
          />
        ) : (
          <ProductGrid
            products={data?.return.products}
            emptyTitle='Return'
            isLoading={!!isLoadingPage}
          />
        )}

        {/* Pagination */}
        {pagination && (
          <div className='mt-4 pt-4 border-t border-border flex flex-row sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-muted-foreground'>
            <Select
              value={String(limit)}
              onValueChange={(value) => onLimitChange(Number(value))}>
              <SelectTrigger className='h-8 w-[104px] text-xs rounded-lg border-border '>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LIMIT_OPTIONS.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size} / page
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {pagination.totalPages > 1 && (
              <div className='flex items-center justify-center gap-2 text-muted-foreground ml-auto'>
                <Button
                  variant='ghost'
                  size='icon'
                  className='h-8 w-8 rounded-full'
                  disabled={page <= 1}
                  onClick={() => onPageChange(page - 1)}
                  aria-label='Previous page'>
                  <ChevronLeft className='h-4 w-4' />
                </Button>
                <p>
                  Page {page} of {pagination.totalPages}
                </p>
                <Button
                  variant='ghost'
                  size='icon'
                  className='h-8 w-8 rounded-full'
                  disabled={page >= pagination.totalPages}
                  onClick={() => onPageChange(page + 1)}
                  aria-label='Next page'>
                  <ChevronRight className='h-4 w-4' />
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductPerformanceCard;
