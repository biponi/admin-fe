import React from "react";
import { UserPerformanceDetailResponse } from "../../../api/adminAudit";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Badge } from "../../../components/ui/badge";
import { Skeleton } from "../../../components/ui/skeleton";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { ScrollArea } from "../../../components/ui/scroll-area";
import { Package, ShoppingCart, Clock, History, ArrowRight } from "lucide-react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

interface UserActivityTimelineProps {
  userDetail: UserPerformanceDetailResponse | null;
  isLoading: boolean;
  error?: any;
}

export const UserActivityTimeline: React.FC<UserActivityTimelineProps> = ({
  userDetail,
  isLoading,
  error,
}) => {
  if (isLoading && !userDetail) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <Alert variant="destructive">
            <AlertDescription>Error: {error}</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  if (!userDetail) {
    return null;
  }

  // Combine and sort activities
  const recentOrderActions = userDetail.orderOperations.recentActions.map(
    (action) => ({
      type: "order" as const,
      id: action.id,
      timestamp: action.timestamps.createdAt,
      data: action,
    })
  );

  const recentAdjustments = userDetail.productAdjustments.recentAdjustments.map(
    (adjustment) => ({
      type: "adjustment" as const,
      id: adjustment.id,
      timestamp: adjustment.timestamps.createdAt,
      data: adjustment,
    })
  );

  const allActivities = [...recentOrderActions, ...recentAdjustments].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="w-5 h-5 text-foreground" />
          Recent activity
        </CardTitle>
        <CardDescription>Your latest operations and changes</CardDescription>
      </CardHeader>

      <CardContent>
        {allActivities.length === 0 ? (
          <Alert>
            <AlertDescription>No recent activities found</AlertDescription>
          </Alert>
        ) : (
          <ScrollArea className="h-[600px] pr-4">
            <div className="relative space-y-3">
              {/* Timeline line */}
              <div className="absolute left-[19px] top-2 bottom-2 w-px bg-gradient-to-b from-border via-border to-transparent" />

              {allActivities.slice(0, 20).map((activity) => (
                <div key={activity.id} className="relative pl-12">
                  {/* Timeline node */}
                  <div
                    className={`absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border-4 border-background shadow-sm ${
                      activity.type === "order"
                        ? "bg-indigo-500/15 text-indigo-600"
                        : "bg-emerald-500/15 text-emerald-600"
                    }`}>
                    {activity.type === "order" ? (
                      <ShoppingCart className="h-4 w-4" />
                    ) : (
                      <Package className="h-4 w-4" />
                    )}
                  </div>

                  {/* Activity row — left content grows, right rail of
                      amount/timestamp stays fixed-width, so a wide desktop
                      card reads as a ledger row instead of a narrow stack. */}
                  <div
                    className={`flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-all hover:shadow-md sm:flex-row sm:items-center sm:gap-4 ${
                      activity.type === "order"
                        ? "hover:border-indigo-300"
                        : "hover:border-emerald-300"
                    }`}>
                    {activity.type === "order" ? (
                      <>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-foreground">
                              Order #{activity.data.orderNumber}
                            </p>
                            <Badge variant="outline" className="bg-background text-xs">
                              {activity.data.operation.replace(/_/g, " ")}
                            </Badge>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground sm:truncate">
                            {activity.data.operationDescription}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground sm:w-40 sm:shrink-0 sm:flex-col sm:items-end sm:gap-0.5 sm:text-right">
                          <Clock className="h-3 w-3 sm:hidden" />
                          <span className="font-medium text-foreground/80">
                            {dayjs(activity.timestamp).fromNow()}
                          </span>
                          <span className="hidden sm:inline">
                            {dayjs(activity.timestamp).format("MMM D, YYYY · HH:mm")}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-foreground">
                              {activity.data.productName}
                            </p>
                            <span className="text-xs text-muted-foreground">
                              SKU {activity.data.productSku}
                            </span>
                          </div>
                          <p className="mt-1 text-sm italic text-muted-foreground sm:truncate">
                            "{activity.data.reason}"
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-4">
                          <div className="flex items-center gap-1.5 text-sm text-foreground">
                            <span className="tabular-nums text-muted-foreground">
                              {activity.data.oldQuantity}
                            </span>
                            <ArrowRight className="h-3 w-3 text-muted-foreground" />
                            <span className="font-semibold tabular-nums text-emerald-600">
                              {activity.data.newQuantity}
                            </span>
                          </div>
                          <Badge
                            variant={
                              activity.data.adjustmentType === "add"
                                ? "default"
                                : "destructive"
                            }
                            className="shrink-0 tabular-nums">
                            {activity.data.quantityChange > 0 ? "+" : ""}
                            {activity.data.quantityChange}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground sm:w-40 sm:shrink-0 sm:flex-col sm:items-end sm:gap-0.5 sm:text-right">
                          <Clock className="h-3 w-3 sm:hidden" />
                          <span className="font-medium text-foreground/80">
                            {dayjs(activity.timestamp).fromNow()}
                          </span>
                          <span className="hidden sm:inline">
                            {dayjs(activity.timestamp).format("MMM D, YYYY · HH:mm")}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};
