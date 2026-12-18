// ============================================
// FILE: components/reports/ProductPerformanceCard.tsx
// ============================================
import React, { useEffect, useRef, useState } from "react";
import { Button } from "../../components/ui/button";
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

interface ProductPerformanceCardProps {
  data: any;
  page: number;
  onPageChange: (page: number) => void;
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
      <div
        ref={scrollRef}
        className={`grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto transition-opacity duration-200 ${
          isLoading ? "opacity-40 pointer-events-none" : ""
        }`}>
        {products?.length === 0 && <EmptyMuted title={emptyTitle} />}
        {products?.map((product: any, index: number) => (
          <div
            key={index}
            className='flex items-center gap-4 p-4 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors'>
            {product.thumbnail ? (
              <img
                src={product.thumbnail}
                alt={product.productName}
                className='w-16 h-16 object-cover rounded-lg'
              />
            ) : (
              <div className='w-16 h-16 bg-slate-100 rounded-lg flex items-center justify-center'>
                <Package className='h-8 w-8 text-slate-400' />
              </div>
            )}
            <div className='flex-1 min-w-0'>
              <p className='font-medium text-slate-900 truncate'>
                {product.productName}
              </p>
              <div className='flex items-center gap-4 mt-1 text-sm text-slate-500'>
                <span>{product.totalUnitsSold} units sold</span>
                <span>•</span>
                <span>{product.orderCount} orders</span>
              </div>
            </div>
            <div className='text-right'>
              <p className='font-bold text-lg text-slate-900'>
                {formatCurrencyStatic(product.totalRevenue)}
              </p>
              <p className='text-sm text-slate-500'>
                Avg: {formatCurrencyStatic(product.averageUnitPrice)}
              </p>
            </div>
          </div>
        ))}
      </div>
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
    <Empty className='from-slate-50 to-white h-full bg-gradient-to-b from-30%'>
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
  onPageChange,
  onDownload,
  isLoadingPage,
}) => {
  const [metric, setMetric] = useState<"order" | "return">("order");

  const pagination =
    metric === "order"
      ? data?.order?.pagination
      : data?.return?.pagination;

  return (
    <div className='bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden'>
      {/* Header */}
      <div className='p-5 border-b border-slate-100'>
        <div className='flex items-start justify-between'>
          <div>
            <h3 className='text-lg font-semibold text-slate-900'>
              Product Performance
            </h3>
            <p className='text-sm text-slate-500 mt-1'>
              Top performing products by sales
            </p>
          </div>
          <div className='flex gap-2'>
            <div className='inline-flex items-center bg-slate-100 p-1 rounded-lg'>
              <Button
                variant={metric === "order" ? "default" : "ghost"}
                onClick={() => setMetric("order")}
                size='sm'
                className={`rounded-md transition-all duration-200 ${
                  metric === "order"
                    ? "bg-white shadow-sm text-indigo-600"
                    : "hover:bg-white/50 text-slate-600"
                }`}>
                Order
              </Button>
              <Button
                variant={metric === "return" ? "default" : "ghost"}
                onClick={() => setMetric("return")}
                size='sm'
                className={`rounded-md transition-all duration-200 ${
                  metric === "return"
                    ? "bg-white shadow-sm text-indigo-600"
                    : "hover:bg-white/50 text-slate-600"
                }`}>
                Returns
              </Button>
            </div>
            {useRoleCheck().hasRequiredPermission("Report", "download") && (
              <button
                onClick={onDownload}
                className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors'>
                <Download className='h-3.5 w-3.5' />
                Download
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className='p-5'>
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
        {pagination && pagination.totalPages > 1 && (
          <div className='mt-4 flex items-center justify-center gap-3 text-sm text-slate-500'>
            <Button
              variant='outline'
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
              variant='outline'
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
    </div>
  );
};

export default ProductPerformanceCard;
