import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Plus,
  Bell,
  Inbox,
  Trash2,
  CheckCheck,
  Check,
  ArrowRight,
  SlidersHorizontal,
} from "lucide-react";
import { useNotifications } from "../../notification/useNotifications";
import { getTopicStyle, PRIORITY_STYLES } from "../../notification/notificationTopics";
import { formatDistanceToNow } from "date-fns";
import { Button } from "../../components/ui/button";
import { InlineLoader } from "../../components/loaders";
import { Tabs, TabsList, TabsTrigger } from "../../components/ui/tabs";
import CreateNotificationModal from "./CreateNotificationModal";
import NotificationDetailModal, {
  type NotificationDetail,
} from "./NotificationDetailModal";
import { cn } from "../../lib/utils";
import { hasPagePermission } from "../../utils/helperFunction";
import { PageHeader } from "../../components/PageHeader";
import { MobilePage, rippleProps } from "../../components/mobile";

const NotificationPage: React.FC = () => {
  const {
    notifications,
    unreadCount,
    loading,
    hasMore,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    loadMore,
    fetchNotifications,
  } = useNotifications();
  const userState = useSelector((state: any) => state?.user);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<"all" | "unread" | "read">("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string>("all");
  const [detailNotification, setDetailNotification] =
    useState<NotificationDetail | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const readCount = notifications.length - unreadCount;

  // Filter notifications based on active tab
  const filteredNotifications = notifications.filter((notification) => {
    const isUnread = !notification.read;

    if (activeTab === "unread") return isUnread;
    if (activeTab === "read") return !isUnread;
    return true; // 'all' tab
  });

  // Further filter by topic
  const displayNotifications =
    selectedTopic === "all"
      ? filteredNotifications
      : filteredNotifications.filter((n) => n.topic === selectedTopic);

  // Get unique topics from notifications
  const uniqueTopics = Array.from(new Set(notifications.map((n) => n.topic)));

  // Clicking a row opens the detail modal (and marks it read). Navigation
  // happens from the modal's action button, not the row itself.
  const handleNotificationClick = (notification: any) => {
    if (!notification.read) {
      markAsRead(notification._id);
    }
    setDetailNotification(notification);
    setIsDetailOpen(true);
  };

  // Handle scroll for infinite loading
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollTop + clientHeight >= scrollHeight - 100 && hasMore && !loading) {
      loadMore();
    }
  };

  return (
    <MobilePage
      title="Notifications"
      icon={<Bell className="h-5 w-5" />}
      noBottomNav
      actions={
        <>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              aria-label="Mark all as read"
              className="m3-ripple grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary active:scale-95 transition-transform"
              {...rippleProps()}>
              <CheckCheck className="h-5 w-5" />
            </button>
          )}
          {hasPagePermission(
            "notifications",
            "create",
            userState?.permissions
          ) && (
            <button
              onClick={() => setIsCreateModalOpen(true)}
              aria-label="Create notification"
              className="m3-ripple grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm active:scale-95 transition-transform"
              {...rippleProps()}>
              <Plus className="h-5 w-5" />
            </button>
          )}
        </>
      }>
    <div className="container mx-auto py-8 px-4 max-w-5xl mobile:pb-[calc(5rem+env(safe-area-inset-bottom))]">
      {/* Header */}
      <PageHeader
        className="mb-6 mobile:hidden"
        icon={<Bell className="h-5 w-5 text-white" />}
        title="Notifications"
        subtitle={
          unreadCount > 0
            ? `${unreadCount} unread of ${notifications.length} total`
            : "You're all caught up"
        }
        count={
          <span className="rounded-md px-2.5 py-1 text-base font-semibold text-muted-foreground tabular-nums">
            {notifications.length} total
          </span>
        }
        actions={
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button
                onClick={markAllAsRead}
                variant="outline"
                size="sm"
                className="h-8 rounded-md border-border text-muted-foreground hover:bg-muted gap-1.5 text-[12px]">
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </Button>
            )}
            {hasPagePermission(
              "notifications",
              "create",
              userState?.permissions
            ) && (
              <Button
                onClick={() => setIsCreateModalOpen(true)}
                size="sm"
                className="h-8 rounded-md bg-foreground text-background hover:bg-foreground/90 gap-1.5 text-[12px]">
                <Plus className="h-3.5 w-3.5" />
                Create notification
              </Button>
            )}
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-3 gap-3 mb-4">
        {[
          {
            label: "Total",
            value: notifications.length,
            tile: "bg-muted text-muted-foreground",
            Icon: Bell,
          },
          {
            label: "Unread",
            value: unreadCount,
            tile: "bg-emerald-50 text-emerald-600 dark:bg-[#0F2A1A] dark:text-[#4ADE80]",
            Icon: Inbox,
          },
          {
            label: "Read",
            value: readCount,
            tile: "bg-muted text-muted-foreground",
            Icon: CheckCheck,
          },
        ].map(({ label, value, tile, Icon }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {label}
              </p>
              <p className="text-2xl font-semibold text-foreground mt-0.5">
                {value}
              </p>
            </div>
            <div
              className={cn(
                "flex items-center justify-center w-8 h-8 rounded-lg",
                tile
              )}>
              <Icon className="h-4 w-4" />
            </div>
          </div>
        ))}
      </div>

      {/* List card */}
      <div className="rounded-xl border border-border bg-background overflow-hidden">
        {/* Filter bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 px-4 py-3 border-b border-border bg-muted/40 md:flex-row md:items-center">
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as any)}>
            <TabsList className="bg-background border border-border rounded-md h-8">
              <TabsTrigger
                value="all"
                className="text-[12px] rounded-sm data-[state=active]:bg-foreground data-[state=active]:text-background">
                All ({notifications.length})
              </TabsTrigger>
              <TabsTrigger
                value="unread"
                className="text-[12px] rounded-sm data-[state=active]:bg-foreground data-[state=active]:text-background">
                Unread ({unreadCount})
              </TabsTrigger>
              <TabsTrigger
                value="read"
                className="text-[12px] rounded-sm data-[state=active]:bg-foreground data-[state=active]:text-background">
                Read ({readCount})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Topic filter */}
          <div className="flex items-center gap-2 rounded-md border border-border bg-background px-2.5 h-8">
            <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="border-none bg-transparent text-[12px] text-muted-foreground focus:outline-none focus:ring-0 pr-6 cursor-pointer">
              <option value="all">All topics</option>
              {uniqueTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {getTopicStyle(topic).label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* List */}
        <div
          className="h-[calc(100vh-420px)] min-h-[320px] overflow-y-auto"
          onScroll={handleScroll}>
          {loading && notifications.length === 0 ? (
            <div>
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 px-4 py-3.5 border-b border-border">
                  <div className="w-9 h-9 rounded-lg bg-muted animate-pulse shrink-0" />
                  <div className="flex-1 space-y-2 py-0.5">
                    <div className="h-3 w-1/3 bg-muted rounded animate-pulse" />
                    <div className="h-3 w-2/3 bg-muted rounded animate-pulse" />
                    <div className="h-2.5 w-1/4 bg-muted rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : displayNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-muted">
                <Inbox className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">
                  No notifications found
                </p>
                <p className="text-[12px] text-muted-foreground mt-0.5">
                  {activeTab === "unread"
                    ? "You're all caught up"
                    : activeTab === "read"
                    ? "No read notifications yet"
                    : "No notifications to display"}
                </p>
              </div>
            </div>
          ) : (
            <div>
              {displayNotifications.map((notification) => {
                const isUnread = !notification.read;
                const { icon: TopicIcon, tile, label } = getTopicStyle(
                  notification.topic
                );
                const priorityClass = notification.priority
                  ? PRIORITY_STYLES[notification.priority]
                  : undefined;

                return (
                  <div
                    key={notification._id}
                    onClick={() => handleNotificationClick(notification)}
                    className={cn(
                      "group relative flex items-start gap-3 px-4 py-3.5 border-b border-border cursor-pointer transition-colors last:border-b-0",
                      isUnread ? "bg-muted/40" : "bg-background hover:bg-muted"
                    )}>
                    {/* Unread rail */}
                    {isUnread && (
                      <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-emerald-500" />
                    )}

                    {/* Topic icon tile */}
                    <div
                      className={cn(
                        "flex items-center justify-center w-9 h-9 rounded-lg border border-border shrink-0",
                        tile
                      )}>
                      <TopicIcon className="h-4 w-4" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={cn(
                            "text-[13px] truncate",
                            isUnread
                              ? "font-semibold text-foreground"
                              : "font-medium text-muted-foreground"
                          )}>
                          {notification.subject}
                        </p>
                        <span className="shrink-0 text-[11px] text-muted-foreground">
                          {formatDistanceToNow(
                            new Date(notification.createdAt),
                            { addSuffix: true }
                          )}
                        </span>
                      </div>

                      <p className="text-[12px] text-muted-foreground mt-1 leading-relaxed">
                        {notification.message}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="inline-flex items-center px-1.5 py-px rounded border border-border bg-muted text-[10px] font-medium text-muted-foreground">
                          {label}
                        </span>
                        {notification.priority &&
                          notification.priority !== "normal" &&
                          priorityClass && (
                            <span
                              className={cn(
                                "inline-flex items-center px-1.5 py-px rounded border text-[10px] font-semibold uppercase tracking-wide",
                                priorityClass
                              )}>
                              {notification.priority}
                            </span>
                          )}
                        {notification.actionUrl && (
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-foreground group-hover:gap-1 transition-all">
                            {notification.actionText || "View details"}
                            <ArrowRight className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Row actions */}
                    <div
                      className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mobile:opacity-100"
                      onClick={(e) => e.stopPropagation()}>
                      {isUnread && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            markAsRead(notification._id);
                          }}
                          className="h-9 w-9 p-0 rounded-md text-muted-foreground hover:text-emerald-600 hover:bg-emerald-50 dark:hover:text-[#4ADE80] dark:hover:bg-[#0F2A1A] mobile:h-8 mobile:w-8"
                          title="Mark as read">
                          <Check className="h-4 w-4 mobile:h-3.5 mobile:w-3.5" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm("Delete this notification?")) {
                            deleteNotification(notification._id);
                          }
                        }}
                        className="h-9 w-9 p-0 rounded-md text-muted-foreground hover:text-rose-600 hover:bg-rose-50 dark:hover:text-[#FB7185] dark:hover:bg-[#2A1016] mobile:h-8 mobile:w-8"
                        title="Delete">
                        <Trash2 className="h-4 w-4 mobile:h-3.5 mobile:w-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}

              {/* Loading more */}
              {loading && notifications.length > 0 && (
                <InlineLoader
                  domain='chat'
                  text='Loading Notifications'
                  className='py-3 border-t border-border text-[11px] text-muted-foreground'
                />
              )}

              {/* End of list */}
              {!hasMore && displayNotifications.length > 0 && (
                <div className="text-center py-4">
                  <span className="text-[11px] text-muted-foreground">
                    You've reached the end
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Create Notification Modal */}
      <CreateNotificationModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => {
          setIsCreateModalOpen(false);
          fetchNotifications(1, false);
        }}
      />

      {/* Notification Detail Modal */}
      <NotificationDetailModal
        notification={detailNotification}
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        onNavigate={(url) => navigate(url)}
      />
    </div>
    </MobilePage>
  );
};

export default NotificationPage;
