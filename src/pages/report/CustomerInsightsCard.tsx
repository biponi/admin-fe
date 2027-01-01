// ============================================
// FILE: components/reports/CustomerInsightsCard.tsx
// ============================================
import React from "react";
import { Download, Users, UserPlus, UserCheck } from "lucide-react";
import useRoleCheck from "../auth/hooks/useRoleCheck";

interface CustomerInsightsCardProps {
  data: any;
  onDownload: () => void;
}

const CustomerInsightsCard: React.FC<CustomerInsightsCardProps> = ({
  data,
  onDownload,
}) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const topCustomersData =
    data.topCustomers?.slice(0, 5).map((customer: any) => ({
      name:
        `${customer.customerName} (${customer.phoneNumber})` ||
        customer.phoneNumber,
      spent: customer.totalSpent,
      orders: customer.orderCount,
    })) || [];

  return (
    <div className="bg-background rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
      {/* Header */}
      <div className="p-4 md:p-5 border-b border-border">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
              <Users className="h-4.5 w-4.5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">
                Customer Insights
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                Customer analytics and top performers
              </p>
            </div>
          </div>
          {useRoleCheck().hasRequiredPermission("Report", "download") && (
            <button
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted-foreground bg-background border border-border rounded-lg hover:bg-muted transition-colors">
              <Download className="h-3.5 w-3.5" />
              Download
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 md:p-5 space-y-6">
        {/* Summary Metrics — desktop grid */}
        <div className="hidden md:grid gap-3 grid-cols-3">
          <div className="bg-indigo-50 rounded-xl border border-indigo-100 p-4 transition-colors">
            <div className="flex items-center gap-2 text-indigo-600 mb-2">
              <Users className="h-4 w-4" />
              <p className="text-sm font-medium">Total</p>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {data.summary?.totalUniqueCustomers || 0}
            </p>
          </div>

          <div className="bg-emerald-50 rounded-xl border border-emerald-100 p-4 transition-colors">
            <div className="flex items-center gap-2 text-emerald-600 mb-2">
              <UserPlus className="h-4 w-4" />
              <p className="text-sm font-medium">New</p>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {data.summary?.newCustomers || 0}
            </p>
          </div>

          <div className="bg-violet-50 rounded-xl border border-violet-100 p-4 transition-colors">
            <div className="flex items-center gap-2 text-violet-600 mb-2">
              <UserCheck className="h-4 w-4" />
              <p className="text-sm font-medium">Returning</p>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {data.summary?.returningCustomers || 0}
            </p>
          </div>
        </div>

        {/* Summary Metrics — mobile scrollable chip row */}
        <div className="md:hidden flex gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="shrink-0 min-w-[140px] bg-indigo-50 rounded-xl border border-indigo-100 p-3 transition-colors">
            <div className="flex items-center gap-2 text-indigo-600 mb-1.5">
              <Users className="h-3.5 w-3.5" />
              <p className="text-xs font-medium">Total</p>
            </div>
            <p className="text-lg font-bold text-foreground">
              {data.summary?.totalUniqueCustomers || 0}
            </p>
          </div>

          <div className="shrink-0 min-w-[140px] bg-emerald-50 rounded-xl border border-emerald-100 p-3 transition-colors">
            <div className="flex items-center gap-2 text-emerald-600 mb-1.5">
              <UserPlus className="h-3.5 w-3.5" />
              <p className="text-xs font-medium">New</p>
            </div>
            <p className="text-lg font-bold text-foreground">
              {data.summary?.newCustomers || 0}
            </p>
          </div>

          <div className="shrink-0 min-w-[140px] bg-violet-50 rounded-xl border border-violet-100 p-3 transition-colors">
            <div className="flex items-center gap-2 text-violet-600 mb-1.5">
              <UserCheck className="h-3.5 w-3.5" />
              <p className="text-xs font-medium">Returning</p>
            </div>
            <p className="text-lg font-bold text-foreground">
              {data.summary?.returningCustomers || 0}
            </p>
          </div>
        </div>

        {/* Top Customers List */}
        {topCustomersData.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Top 5 Customers by Spending
            </h3>
            <div className="space-y-2">
              {topCustomersData.map((customer: any, index: number) => {
                const maxSpent = topCustomersData[0]?.spent || 1;
                const pct = Math.max(
                  4,
                  Math.round((customer.spent / maxSpent) * 100),
                );
                return (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 rounded-xl border border-border/60 hover:border-border hover:shadow-sm transition-all">
                    <div className="shrink-0 w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-semibold">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {customer.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {customer.orders} orders
                      </p>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden mt-1.5">
                        <div
                          className="h-full bg-indigo-500 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-foreground">
                      {formatCurrency(customer.spent)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerInsightsCard;
