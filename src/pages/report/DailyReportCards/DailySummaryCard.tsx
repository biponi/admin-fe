// ============================================
// FILE: src/pages/report/DailyReportCards/DailySummaryCard.tsx
// ============================================
import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import {
  Download,
  Package,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  Clock,
} from "lucide-react";
import { format } from "date-fns";
import useRoleCheck from "../../auth/hooks/useRoleCheck";

interface DailySummaryCardProps {
  data: {
    date: string;
    products: any;
    sales: any;
    orders: any;
    timestamp: string;
    processingTime?: string;
  };
  isSingleDate: boolean;
  dateRange: { from: Date; to: Date };
  onDownload: (type: "csv" | "pdf", reportType?: string) => void;
}

const DailySummaryCard: React.FC<DailySummaryCardProps> = ({
  data,
  isSingleDate,
  dateRange,
  onDownload,
}) => {
  const { hasRequiredPermission } = useRoleCheck();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) {
      return "Date not available";
    }
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      return "Invalid date";
    }
    return format(date, "PPP");
  };

  const formatRangeDate = (date: Date) => {
    if (!date || isNaN(date.getTime())) {
      return "Invalid date";
    }
    return format(date, "MMM dd, yyyy");
  };

  return (
    <Card className="border-border shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-[15px] font-semibold text-foreground">Daily Summary</CardTitle>
            <CardDescription className="text-[12px] text-muted-foreground">
              {isSingleDate
                ? `Report for ${data.date ? formatDate(data.date) : "Date not available"}`
                : `Reports from ${formatRangeDate(dateRange.from)} to ${formatRangeDate(
                    dateRange.to
                  )}`}
            </CardDescription>
          </div>
          {hasRequiredPermission("Report", "download") && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDownload("csv", "daily-summary")}
              className="h-8 px-3 gap-1.5 text-[13px] font-medium text-muted-foreground border-border/60 hover:border-border hover:bg-muted shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150">
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Products Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[11px] font-medium tracking-widest uppercase text-muted-foreground">
              <Package className="h-3.5 w-3.5" />
              Products
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="text-[12px] text-muted-foreground">Total Processed</span>
                <span className="text-[22px] font-semibold text-foreground leading-none">{data.products.totalProcessed}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-[12px] text-muted-foreground">Items Updated</span>
                <span className="text-[15px] font-semibold text-foreground">
                  {data.products.itemsUpdated}
                </span>
              </div>
              {data.products.processingTime && (
                <div className="flex justify-between items-baseline">
                  <span className="text-[11px] text-muted-foreground">Processing Time</span>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {data.products.processingTime}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Sales Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[11px] font-medium tracking-widest uppercase text-muted-foreground">
              <DollarSign className="h-3.5 w-3.5" />
              Sales
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="text-[12px] text-muted-foreground">Total Revenue</span>
                <span className="text-[22px] font-semibold text-emerald-600 leading-none">
                  {formatCurrency(data.sales.totalRevenue)}
                </span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-[12px] text-muted-foreground">Total Paid</span>
                <span className="text-[15px] font-semibold text-foreground">
                  {formatCurrency(data.sales.totalPaid)}
                </span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-[12px] text-muted-foreground">Avg Order Value</span>
                <span className="text-[15px] font-semibold text-foreground">
                  {formatCurrency(data.sales.averageOrderValue)}
                </span>
              </div>
            </div>
          </div>

          {/* Orders Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[11px] font-medium tracking-widest uppercase text-muted-foreground">
              <ShoppingCart className="h-3.5 w-3.5" />
              Orders
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="text-[12px] text-muted-foreground">Total Orders</span>
                <span className="text-[22px] font-semibold text-foreground leading-none">{data.orders.totalCount}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-[12px] text-muted-foreground">Completed</span>
                <span className="text-[15px] font-semibold text-emerald-600">
                  {data.orders.byStatus.completed || 0}
                </span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-[12px] text-muted-foreground">Pending</span>
                <span className="text-[15px] font-semibold text-amber-600">
                  {data.orders.byStatus.pending || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Additional Metrics */}
          <div className="space-y-3 md:col-span-2 lg:col-span-3">
            <div className="flex items-center gap-2 text-[11px] font-medium tracking-widest uppercase text-muted-foreground">
              <TrendingUp className="h-3.5 w-3.5" />
              Additional Metrics
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="bg-background border border-border rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-3">
                <p className="text-[11px] text-muted-foreground">Total Discount</p>
                <p className="text-[15px] font-semibold text-foreground">
                  {formatCurrency(data.sales.totalDiscount)}
                </p>
              </div>
              <div className="bg-background border border-border rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-3">
                <p className="text-[11px] text-muted-foreground">Delivery Charge</p>
                <p className="text-[15px] font-semibold text-foreground">
                  {formatCurrency(data.sales.totalDeliveryCharge)}
                </p>
              </div>
              {data.processingTime && (
                <div className="bg-background border border-border rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-3">
                  <p className="text-[11px] text-muted-foreground">Report Generation</p>
                  <p className="text-[15px] font-semibold text-foreground">{data.processingTime}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DailySummaryCard;
