// ============================================
// FILE: components/reports/PaymentMethodsCard.tsx
// ============================================
import React from "react";
import { Download, CreditCard } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import useRoleCheck from "../auth/hooks/useRoleCheck";

interface PaymentMethodsCardProps {
  data: any;
  onDownload: () => void;
}

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

const PaymentMethodsCard: React.FC<PaymentMethodsCardProps> = ({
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

  const chartData =
    data.breakdown?.map((item: any) => ({
      name: item.paymentType.toUpperCase(),
      value: item.totalAmount,
      count: item.transactionCount,
    })) || [];

  return (
    <div className="bg-background rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
      {/* Header */}
      <div className="p-4 md:p-5 border-b border-border">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
              <CreditCard className="h-4.5 w-4.5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">
                Payment Methods
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                Payment method breakdown and analytics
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
        {/* Summary */}
        <div className="grid gap-3 grid-cols-2">
          <div className="bg-indigo-50 rounded-xl border border-indigo-100 p-4 transition-colors">
            <div className="flex items-center gap-2 text-indigo-600 mb-2">
              <CreditCard className="h-4 w-4" />
              <p className="text-sm font-medium">Total Transactions</p>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {data.summary?.totalTransactions || 0}
            </p>
          </div>
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/60 rounded-xl border border-emerald-100 p-4">
            <p className="text-sm font-medium text-emerald-600 mb-2">
              Total Amount
            </p>
            <p className="text-2xl font-bold text-foreground">
              {formatCurrency(data.summary?.totalAmount || 0)}
            </p>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-muted rounded-xl p-4">
          <h4 className="text-sm font-semibold text-foreground mb-1">
            Payment Distribution
          </h4>
          <p className="text-xs text-muted-foreground mb-4">
            Amount distribution by payment method
          </p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name}: ${(percent ?? 0 * 100).toFixed(0)}%`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey="value">
                {chartData.map((entry: any, index: number) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: any, name: any, props: any) => [
                  `${formatCurrency(value)} (${
                    props.payload.count
                  } transactions)`,
                  name,
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Breakdown List */}
        <div>
          <h4 className="text-sm font-semibold text-foreground mb-3">
            Method Breakdown
          </h4>
          <div className="space-y-2">
            {data.breakdown?.map((method: any, index: number) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-muted rounded-xl border border-border/60 hover:bg-muted/70 hover:border-border transition-colors">
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <div>
                    <p className="font-medium text-foreground">
                      {method.paymentType.toUpperCase()}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {method.transactionCount} transactions
                    </p>
                  </div>
                </div>
                <p className="font-bold text-foreground">
                  {formatCurrency(method.totalAmount)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodsCard;
