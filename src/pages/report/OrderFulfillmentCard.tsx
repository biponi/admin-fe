// ============================================
// FILE: components/reports/OrderFulfillmentCard.tsx
// ============================================
import React from "react";
import { Download, Package, AlertCircle, Clock } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../../components/ui/chart";
import useRoleCheck from "../auth/hooks/useRoleCheck";

interface OrderFulfillmentCardProps {
  data: any;
  onDownload: () => void;
}

const chartConfig = {
  count: {
    label: "Count",
    color: "#6366f1",
  },
  value: {
    label: "Value",
    color: "#8b5cf6",
  },
} satisfies ChartConfig;

const OrderFulfillmentCard: React.FC<OrderFulfillmentCardProps> = ({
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

  const statusChartData =
    data.statusDistribution?.map((item: any) => ({
      status: item.status.charAt(0).toUpperCase() + item.status.slice(1),
      count: item.count,
      value: item.totalValue,
    })) || [];

  return (
    <div className='bg-background rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden'>
      {/* Header */}
      <div className='p-4 md:p-5 border-b border-border'>
        <div className='flex items-start justify-between'>
          <div className='flex items-center gap-3'>
            <div className='w-9 h-9 rounded-lg bg-violet-50 flex items-center justify-center shrink-0'>
              <Package className='h-4.5 w-4.5 text-violet-600' />
            </div>
            <div>
              <h3 className='text-lg font-semibold text-foreground'>
                Order Fulfillment
              </h3>
              <p className='text-sm text-muted-foreground mt-1'>
                Order status distribution and fulfillment metrics
              </p>
            </div>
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

      {/* Content */}
      <div className='p-4 md:p-5 space-y-6'>
        {/* Stuck Orders Alert */}
        <div className='w-full grid grid-cols-1 gap-3 md:grid-cols-2'>
          {data.stuckOrders && data.stuckOrders.count > 0 && (
            <div className='p-4 bg-rose-50 border border-rose-200 rounded-xl'>
              <div className='flex items-center gap-2 text-rose-700 mb-3'>
                <AlertCircle className='h-5 w-5' />
                <p className='font-semibold'>
                  {data.stuckOrders.count} Orders Need Attention
                </p>
              </div>
              <div className='grid grid-cols-1 gap-2 md:grid-cols-2 max-h-full overflow-y-auto'>
                {data.stuckOrders.orders
                  ?.slice(0, 10)
                  .map((order: any, index: number) => (
                    <div
                      key={index}
                      className='flex items-center justify-between p-3 bg-background rounded-xl border border-border hover:border-rose-200 hover:shadow-sm transition-all'>
                      <div>
                        <p className='font-medium text-foreground'>
                          Order #{order.orderNumber}
                        </p>
                        <p className='text-sm text-muted-foreground'>
                          {order.customerName} • {order.customerPhone}
                        </p>
                      </div>
                      <div className='text-right'>
                        <p className='font-bold text-foreground'>
                          {formatCurrency(order.totalPrice)}
                        </p>
                        <p className='text-sm text-rose-600'>
                          {order.ageInDays} days old
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Status Distribution Chart */}
          <div className='h-96 grid grid-cols-1 gap-3'>
            <div className='bg-muted rounded-xl p-4 h-full'>
              <h4 className='text-sm font-semibold text-foreground mb-1'>
                Order Status Distribution
              </h4>
              <p className='text-xs text-muted-foreground mb-4'>
                Number of orders by status
              </p>
              <ChartContainer config={chartConfig} className='h-64 w-full'>
                <BarChart accessibilityLayer data={statusChartData}>
                  <CartesianGrid
                    vertical={true}
                    strokeDasharray='3 3'
                    stroke='#e2e8f0'
                  />
                  <XAxis
                    dataKey='status'
                    tickLine={false}
                    tickMargin={5}
                    axisLine={false}
                    fontWeight={500}
                    fontSize={12}
                    tick={{ fill: "#64748b" }}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator='dashed' />}
                  />
                  <YAxis yAxisId='left' orientation='left' hide />
                  <YAxis yAxisId='right' orientation='right' hide />
                  <Bar
                    yAxisId='left'
                    dataKey='count'
                    fill='var(--color-count)'
                    radius={5}
                    name='Orders'
                  />
                  <Bar
                    yAxisId='right'
                    dataKey='value'
                    fill='var(--color-value)'
                    radius={5}
                    name='Total Value: '
                  />
                </BarChart>
              </ChartContainer>
            </div>
          </div>
        </div>

        {/* Average Age by Status */}
        {data.averageAgeByStatus && data.averageAgeByStatus.length > 0 && (
          <div>
            <h3 className='text-sm font-semibold text-foreground mb-3 flex items-center gap-2'>
              <Clock className='h-4 w-4' />
              Average Order Age by Status
            </h3>
            <div className='grid gap-3 grid-cols-2 md:grid-cols-4'>
              {data.averageAgeByStatus.map((item: any, index: number) => (
                <div
                  key={index}
                  className='bg-muted rounded-xl p-3 border border-border'>
                  <p className='text-xs text-muted-foreground uppercase tracking-wide'>
                    {item.status}
                  </p>
                  <p className='text-lg font-bold text-foreground mt-1'>
                    {item.averageAgeInDays.toFixed(1)} days
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderFulfillmentCard;
