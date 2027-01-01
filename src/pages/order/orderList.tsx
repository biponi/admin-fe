import {
  Check,
  CheckCircleIcon,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  File,
  MinusCircleIcon,
  PlusCircle,
  Settings,
  TimerReset,
  Trash2,
  TruckIcon,
  Search,
  Download,
  RefreshCw,
  RefreshCcw,
  RotateCcw,
  Package,
  Users,
  DollarSign,
  Clock,
  MoreVertical,
  ShoppingBag,
  ShoppingCart,
  Calendar,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  Grid3X3,
  AlertCircle,
  CheckCircle,
  XCircle,
  Truck,
  Edit3,
  Filter,
  PackageCheck,
  PencilLine,
  X,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { PageHeader } from "../../components/PageHeader";
import { Tabs, TabsList, TabsTrigger } from "../../components/ui/tabs";
import dayjs from "dayjs";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { useOrderList } from "./hooks/useOrderList";
import SingleItem from "./components/SingleOrderItem";
import { ReturnOrderList } from "./components/ReturnOrderList";
import { ReturnOrderDetailPanel } from "./components/ReturnOrderDetailPanel";
import { ReturnOrderStats } from "./components/ReturnOrderStats";
import { useEffect, useState, useMemo } from "react";
import { Input } from "../../components/ui/input";
import useDebounce from "../../customHook/useDebounce";
import { CourierProvider, IOrder } from "./interface";
import { useNavigate } from "react-router-dom";
import { Separator } from "../../components/ui/separator";
import EditCustomerInformation from "./editOrderCustomer";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../../components/ui/sheet";
import useOrder from "./hooks/useOrder";

import {
  generateModernInvoice,
  generateMultipleModernInvoicesAndDownloadZip,
} from "../../utils/invoiceGenerator";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "../../components/ui/drawer";
import { Badge } from "../../components/ui/badge";
import AdjustReturnProduct from "./orderReturn";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { ScrollArea } from "../../components/ui/scroll-area";
import { Skeleton } from "../../components/ui/skeleton";
import { InlineLoader } from "@/components/loaders";
import { ConveyorLoop } from "@/components/loading-ui/conveyor-loop";
import { Alert, AlertDescription } from "../../components/ui/alert";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "../../components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import MobileOrderCard from "./components/MobileOrderCard";
import MobileFilterSearch from "./components/MobileFilterSearch";
import MobileOrderHeader from "./components/MobileOrderHeader";
import MobileBulkActions from "./components/MobileBulkActions";
import MobileEmptyState from "./components/MobileEmptyState";
import { MobileBottomNav } from "./components/MobileBottomNav";
import { MobileKeyboardSearch } from "./components/MobileKeyboardSearch";
import {
  MobileFilterSheet,
  FilterOptions,
} from "./components/MobileFilterSheet";
import { MobileSortSheet, SortOption, SORT_OPTIONS } from "./components/MobileSortSheet";
import { sortOrders } from "./utils/sortOrders";
import useRoleCheck from "../auth/hooks/useRoleCheck";
import { selectionHasForeignOrders } from "../../utils/orderPermission";
import { useToast } from "../../components/ui/use-toast";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../components/ui/collapsible";
import { useCourierActions } from "../delivery/hooks/useCourierActions";
import { CourierSelector } from "./components/CourierSelector";
import { useIsMobile } from "../../hooks/use-mobile";
import { BRAND_CONFIG } from "../../config/brand";
import PlaceHolderImage from "../../assets/placeholder.svg";
import { cn } from "@/lib/utils";
import { showOrderModal } from "../../utils/orderModal";
import EditOrderPanelContent from "../order-v2/components/EditCustomerInformationSheet";

const OrderList = () => {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const {
    limit,
    refresh,
    setLimit,
    orderFetching,
    orders,
    currentPageNum,
    totalPages,
    bulkOrders,
    totalOrders,
    getOrderList,
    setBulkOrders,
    setSearchQuery,
    updateCurrentPage,
    deleteOrderData,
    selectedStatus,
    orderStatusCount,
    setSelectedStatus,
    sort,
    setSort,
    performOrderBulkUpdate,

    // Return orders
    returnOrders,
    returnOrderStats,
    returnOrderFetching,
    totalReturnOrders,
    returnTotalPages,
    returnCurrentPage,
    returnSearchQuery,
    returnSelectedStatus,
    selectedReturnOrder,
    setReturnCurrentPage,
    setReturnSearchQuery,
    setReturnSelectedStatus,
    setSelectedReturnOrder,
    getReturnOrderList,
    fetchReturnOrderStats,
  } = useOrderList();

  const { userStore, hasRequiredPermission, hasSomePermissionsForPage } =
    useRoleCheck();

  // Selected orders as full objects — used for own-only bulk action gating
  const selectedBulkOrderObjects =
    orders?.filter((o: IOrder) => bulkOrders?.includes(o?.id)) ?? [];
  const bulkOwnOnlyBlocked = (action: string) =>
    selectionHasForeignOrders(
      userStore?.permissions,
      userStore?.id,
      "order",
      action,
      selectedBulkOrderObjects
    );

  // Maps a bulk action to the order permission it requires (mirrors the
  // backend's resolveAction mapping in routes/v1/order/routes.js)
  const BULK_ACTION_PERMISSION: Record<string, string> = {
    shipped: "update_status",
    complete: "update_status",
    processing: "update_status",
    cancel: "cancel",
    delete: "delete",
  };

  // Permission + own-only guard applied when a bulk action is actually
  // executed (defense in depth behind the gated UI buttons)
  const runBulkAction = (actionType: string, courierProvider?: string) => {
    const requiredAction = BULK_ACTION_PERMISSION[actionType] ?? "update_status";
    if (!hasRequiredPermission("order", requiredAction)) {
      toast({
        variant: "destructive",
        title: "Permission denied",
        description: `You don't have the "${requiredAction.replace("_", " ")}" permission on orders.`,
      });
      return;
    }
    if (
      bulkOwnOnlyBlocked(requiredAction) ||
      bulkOwnOnlyBlocked("bulk_action")
    ) {
      toast({
        variant: "destructive",
        title: "Own-only restriction",
        description: "Deselect orders you didn't create.",
      });
      return;
    }
    void performOrderBulkUpdate(actionType, courierProvider);
  };

  const { editOrderData, updateOrderStatus } = useOrder();

  const { bulkCreateCourierOrders, isBulkCreating } = useCourierActions();

  const [isCopied, setIsCopied] = useState(false);
  const [inputValue, setInputValue] = useState<string>("");
  const [bulkAction, setBulkAction] = useState<string>("");
  const [showDetails, setShowDetails] = useState<boolean>(false);
  const [isReturnProduct, setIsReturnProduct] = useState<boolean>(false);
  const [isEditDialogOpen, setEditDialogOpen] = useState<boolean>(false);
  const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);
  const [editSheetKey, setEditSheetKey] = useState(0);
  const [courierSelectorOpen, setCourierSelectorOpen] =
    useState<boolean>(false);
  const [courierSelectorMobile, setCourierSelectorMobile] =
    useState<boolean>(false);
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    orderId: string;
    status: string;
  } | null>(null);
  const [bulkCourierSelectorOpen, setBulkCourierSelectorOpen] =
    useState<boolean>(false);
  const [bulkCourierSelectorMobile, setBulkCourierSelectorMobile] =
    useState<boolean>(false);
  const [pendingBulkAction, setPendingBulkAction] = useState<string>("");

  // Mobile bottom sheet states
  const [showFilterSheet, setShowFilterSheet] = useState<boolean>(false);
  const [showSortSheet, setShowSortSheet] = useState<boolean>(false);
  const [showKeyboardSearch, setShowKeyboardSearch] = useState<boolean>(false);

  // Return order detail panel state
  const [showReturnDetails, setShowReturnDetails] = useState<boolean>(false);
  const [isReturnView, setIsReturnView] = useState<boolean>(false);

  const debounceHandler = useDebounce(inputValue, 500);

  useEffect(() => {
    if (!!orders && orders.length > 0) setSelectedOrder(orders[0]);
  }, [orders]);

  useEffect(() => {
    setSearchQuery(inputValue);
    //eslint-disable-next-line
  }, [debounceHandler]);

  const handleCopy = () => {
    if (!selectedOrder) return;
    const trackUrl = `${BRAND_CONFIG.website}/order/${selectedOrder?.id}`;
    navigator.clipboard.writeText(trackUrl).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000); // Hide "Copied!" after 2 seconds
    });
  };

  const navigate = useNavigate();

  const handleGenerateInvoice = async () => {
    if (!!selectedOrder) await generateModernInvoice(selectedOrder);
  };

  const renderMobileEmptyView = () => {
    return (
      <MobileEmptyState
        type={inputValue ? "no-search-results" : "no-orders"}
        searchQuery={inputValue}
        onCreateOrder={() => navigate("/order/create")}
        onClearSearch={() => setInputValue("")}
        onRetry={getOrderList}
        hasCreatePermission={hasRequiredPermission("order", "create")}
      />
    );
  };

  const renderDesktopEmptyView = () => {
    return (
      <Card className='border-dashed border-2 border-border'>
        <CardContent className='flex flex-col items-center justify-center py-24 text-center'>
          <div className='w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6'>
            <ShoppingBag className='w-10 h-10 text-muted-foreground' />
          </div>
          <h3 className='text-xl font-semibold text-foreground mb-2'>
            {inputValue ? "No Orders Found" : "No Orders Yet"}
          </h3>
          <p className='text-muted-foreground mb-6 max-w-sm'>
            {inputValue
              ? `No orders match your search for "${inputValue}". Try adjusting your search terms.`
              : "You haven't received any orders yet. Start by creating your first order or wait for customers to place orders."}
          </p>
          {hasRequiredPermission("order", "create") && !inputValue && (
            <Button
              onClick={() => navigate("/order/create")}
              size='lg'
              className='bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white'>
              <PlusCircle className='w-5 h-5 mr-2' />
              Create First Order
            </Button>
          )}
          {inputValue && (
            <Button
              onClick={() => setInputValue("")}
              variant='outline'
              size='lg'>
              <XCircle className='w-4 h-4 mr-2' />
              Clear Search
            </Button>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderStatusButtonView = () => {
    const statusConfig = [
      { key: "", label: "All", icon: Grid3X3, color: "bg-slate-500" },
      {
        key: "processing",
        label: "Processing",
        icon: Clock,
        color: "bg-blue-500",
      },
      {
        key: "shipped",
        label: "Shipped",
        icon: TruckIcon,
        color: "bg-purple-500",
      },
      {
        key: "completed",
        label: "Completed",
        icon: CheckCircle,
        color: "bg-green-500",
      },
      { key: "cancel", label: "Cancelled", icon: XCircle, color: "bg-red-500" },
      {
        key: "return",
        label: "Return",
        icon: RefreshCw,
        color: "bg-orange-500",
      },
    ];

    return (
      <div className='p-1 rounded-xl bg-muted border border-border'>
        <Collapsible>
          <CollapsibleTrigger asChild>
            <Button
              variant={"ghost"}
              className='w-full flex justify-between items-center border border-dashed bg-background'>
              {" "}
              <Filter className='w-4 h-4' />
              <span>
                Status Filter{" "}
                <span className='ml-[2px] px-1.5 py-1 bg-muted uppercase font-semibold text-xs rounded-md'>
                  {selectedStatus || "All"}
                </span>
              </span>
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className='grid grid-cols-2 gap-3 mt-1'>
              {statusConfig.map(({ key, label, icon: Icon, color }) => (
                <Button
                  key={key}
                  variant={selectedStatus === key ? "default" : "ghost"}
                  onClick={() => setSelectedStatus(key)}
                  className={`h-12 flex flex-col items-center gap-1 text-xs font-medium transition-all duration-200 ${
                    selectedStatus === key
                      ? `${color} text-white shadow-lg hover:shadow-xl`
                      : "text-muted-foreground hover:text-foreground hover:bg-background hover:shadow-md"
                  }`}>
                  <Icon className='w-4 h-4' />
                  {label}
                </Button>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    );
  };

  const renderStatusTabsView = () => {
    const statusConfig = [
      { key: "", label: "All Orders", icon: Grid3X3, count: totalOrders },
      {
        key: "processing",
        label: "Processing",
        icon: Clock,
        count: orderStatusCount?.processing ?? 0,
      },
      {
        key: "shipped",
        label: "Shipped",
        icon: TruckIcon,
        count: orderStatusCount?.shipped ?? 0,
      },
      {
        key: "completed",
        label: "Completed",
        icon: CheckCircle,
        count: orderStatusCount?.completed ?? 0,
      },
      {
        key: "cancel",
        label: "Cancelled",
        icon: XCircle,
        count: orderStatusCount?.cancel ?? 0,
      },
    ];

    const activeTab = isReturnView ? "return" : selectedStatus;

    return (
      <div className='py-2 border-0 rounded-md  shadow-none flex justify-between items-center'>
        <Tabs
          value={activeTab}
          onValueChange={(value: string) => {
            if (value === "return") {
              setIsReturnView(true);
              getReturnOrderList();
              fetchReturnOrderStats();
            } else {
              setIsReturnView(false);
              setSelectedStatus(value);
            }
          }}>
          <TabsList className='grid w-full grid-cols-7 bg-muted rounded-xl p-1'>
            {statusConfig.map(({ key, label, icon: Icon, count }) => (
              <TabsTrigger
                key={key}
                value={key}
                className='flex items-center gap-2 text-sm font-medium data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg transition-all duration-200'>
                <Icon className='w-4 h-4' />
                <span className='hidden lg:inline'>{label}</span>
                <span className='font-semibold'>
                  ({count.toLocaleString()})
                </span>
              </TabsTrigger>
            ))}
            <TabsTrigger
              value='return'
              className='flex items-center gap-2 text-sm font-medium data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-sm rounded-lg transition-all duration-200'>
              <RotateCcw className='w-4 h-4' />
              <span className='hidden lg:inline'>Returns</span>
              <span className='font-semibold'>
                ({orderStatusCount?.returnOrderCount ?? 0})
              </span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
        {/* Action Buttons */}
        <div className='flex items-center gap-3 justify-between md:justify-normal'>
          <Button
            variant='outline'
            onClick={() => {
              if (isReturnView) {
                getReturnOrderList();
              } else {
                getOrderList();
              }
            }}
            className='border-border hover:bg-muted w-full md:w-auto'>
            <RefreshCw className='w-4 h-4 mr-2' />
            Refresh
          </Button>
          {!isReturnView && hasRequiredPermission("order", "create") && (
            <Button
              onClick={() => navigate("/order/create")}
              className='bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg'
              size='lg'>
              <PlusCircle className='w-5 h-5 mr-2' />
              Create Order
            </Button>
          )}
        </div>
      </div>
    );
  };

  // Active filter count for bottom nav
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedStatus) count++;
    if (inputValue) count++;
    if (sort) count++;
    return count;
  }, [selectedStatus, inputValue, sort]);

  // Filter handlers
  const handleApplyFilters = (filters: FilterOptions) => {
    // Apply status filter
    if (filters.statuses && filters.statuses.length > 0) {
      setSelectedStatus(filters.statuses[0]);
    } else {
      setSelectedStatus("");
    }
  };

  const handleSort = (sortBy: SortOption) => {
    setSort(sortBy);
  };

  const resetOrderFilters = () => {
    setSelectedStatus("");
    setInputValue("");
    setSort(null);
  };

  // Client-side sort of the currently loaded page — the backend list
  // endpoint has no sortBy/sortOrder param (see src/api/order.ts getOrders).
  const displayOrders = useMemo(() => sortOrders(orders, sort), [orders, sort]);

  const renderMobileView = () => {
    return (
      <div className='min-h-screen bg-muted sm:hidden'>
        {/* Mobile Header */}
        <MobileOrderHeader
          totalOrders={totalOrders}
          todayOrders={0}
          totalRevenue={
            orders
              ? orders.reduce(
                  (sum: number, order: IOrder) => sum + (order.totalPrice || 0),
                  0,
                )
              : 0
          }
          activeCustomers={
            orders
              ? new Set(orders.map((o: IOrder) => o.customer?.phoneNumber)).size
              : 0
          }
          hasCreatePermission={hasRequiredPermission("order", "create")}
          selectedStatus={selectedStatus}
        />

        {/* Mobile Search and Filters */}
        <MobileFilterSearch
          orderStatusCount={orderStatusCount}
          searchValue={inputValue}
          onSearchChange={setInputValue}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          totalOrders={totalOrders}
          onRefresh={getOrderList}
        />

        {/* Mobile Orders List */}
        <div className='px-4 py-4 pb-24'>
          {(!orders || orders.length < 1) && renderMobileEmptyView()}
          {!!orders && orders.length > 0 && (
            <>
              <div className='space-y-2'>
                {displayOrders.map((order: IOrder, index: number) => (
                  <MobileOrderCard
                    key={index}
                    order={order}
                    orderNumber={order?.orderNumber}
                    id={`${order?.id}`}
                    provider={order?.courier?.provider ?? ""}
                    customerName={order?.customer?.name}
                    customerPhoneNumber={order?.customer?.phoneNumber}
                    status={order?.status}
                    district={order?.shipping.district}
                    totalPrice={order?.totalPrice ?? 0}
                    paid={order?.paid}
                    remaining={order?.remaining}
                    updatedAt={order?.timestamps?.updatedAt}
                    isBulkAdded={bulkOrders.includes(order?.id)}
                    fraudDetection={order?.fraudDetection}
                    products={order?.products || []}
                    handleBulkCheck={(val: boolean) => {
                      val
                        ? setBulkOrders([...bulkOrders, order?.id])
                        : setBulkOrders(
                            bulkOrders.filter((b) => b !== order?.id),
                          );
                    }}
                    handleViewDetails={() => {
                      setShowDetails(true);
                      setSelectedOrder(order);
                    }}
                    handleUpdateOrder={() => {
                      setEditDialogOpen(true);
                      setSelectedOrder(order);
                    }}
                    handleModifyProduct={() => {
                      navigate(`/order/modify/${order?.id}`);
                    }}
                    handleReturnProducts={() => {
                      setSelectedOrder(order);
                      setIsReturnProduct(true);
                    }}
                    deleteExistingOrder={deleteOrderData}
                  />
                ))}
              </div>

              {/* Mobile Pagination */}
              {inputValue === "" && (
                <div className='bg-background rounded-xl border border-border p-4 mt-4 mb-32 shadow-sm'>
                  {/* Items count */}
                  <div className='text-center text-sm text-muted-foreground mb-4'>
                    Showing{" "}
                    <span className='font-semibold text-foreground'>
                      {(Number(currentPageNum) - 1) * limit + 1}-
                      {Math.min(Number(currentPageNum) * limit, totalOrders)}
                    </span>{" "}
                    of{" "}
                    <span className='font-semibold text-foreground'>
                      {totalOrders}
                    </span>{" "}
                    orders
                  </div>

                  {/* Pagination Controls */}
                  <div className='flex items-center justify-between gap-4'>
                    <Button
                      disabled={currentPageNum < 2}
                      variant='outline'
                      size='sm'
                      onClick={() => updateCurrentPage(-1)}
                      className='flex items-center gap-2 touch-manipulation'>
                      <ChevronLeft className='h-4 w-4' />
                      Previous
                    </Button>

                    {/* Page indicator */}
                    <div className='flex items-center gap-2'>
                      <span className='text-sm font-medium text-foreground'>
                        Page {currentPageNum} of {totalPages}
                      </span>
                      <Select
                        value={`${limit}`}
                        onValueChange={(value: string) =>
                          setLimit(parseInt(value, 10))
                        }>
                        <SelectTrigger className='w-16 h-8'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Per page</SelectLabel>
                            <SelectItem value='10'>10</SelectItem>
                            <SelectItem value='50'>50</SelectItem>
                            <SelectItem value='100'>100</SelectItem>
                            <SelectItem value='150'>150</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>

                    <Button
                      disabled={currentPageNum >= totalPages}
                      variant='outline'
                      size='sm'
                      onClick={() => updateCurrentPage(1)}
                      className='flex items-center gap-2 touch-manipulation'>
                      Next
                      <ChevronRight className='h-4 w-4' />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Mobile Bulk Actions */}
        <MobileBulkActions
          selectedCount={bulkOrders.length}
          totalCount={orders?.length || 0}
          onClearSelection={() => setBulkOrders([])}
          onSelectAll={() =>
            setBulkOrders(orders?.map((order: IOrder) => order?.id) || [])
          }
          onBulkAction={(action) => {
            if (action === "shipped") {
              setPendingBulkAction("shipped");
              setBulkCourierSelectorMobile(true);
            } else {
              setBulkAction(action);
            }
          }}
          onGenerateInvoices={() =>
            generateMultipleModernInvoicesAndDownloadZip(bulkOrders)
          }
          isVisible={
            !selectedStatus.includes("return") &&
            !!bulkOrders &&
            bulkOrders.length > 0
          }
        />

        {/* Bottom Navigation - Mobile Only */}
        {!showKeyboardSearch && (
          <MobileBottomNav
            onSearchClick={() => setShowKeyboardSearch(true)}
            onFilterClick={() => setShowFilterSheet(true)}
            onSortClick={() => setShowSortSheet(true)}
            activeFilterCount={activeFilterCount}
          />
        )}

        <MobileKeyboardSearch
          open={showKeyboardSearch}
          searchValue={inputValue}
          onSearchChange={setInputValue}
          onClose={() => setShowKeyboardSearch(false)}
        />

        {/* Filter Bottom Sheet */}
        <MobileFilterSheet
          open={showFilterSheet}
          onOpenChange={setShowFilterSheet}
          onApplyFilters={handleApplyFilters}
          initialFilters={{
            statuses: selectedStatus ? [selectedStatus] : [],
          }}
        />

        {/* Sort Bottom Sheet */}
        <MobileSortSheet
          open={showSortSheet}
          onOpenChange={setShowSortSheet}
          onSort={handleSort}
          initialSort={sort ?? "date-desc"}
        />
      </div>
    );
  };

  const renderDesktopView = () => {
    return (
      <div className='min-h-screen md:min-h-[80vh] bg-background hidden sm:block'>
        <div className='max-w-full mx-auto px-0 sm:px-6 lg:px-8'>
          {/* Header Section */}
          <div className='mb-2 px-4 md:px-0'>
            <PageHeader
              icon={<ShoppingCart className='h-5 w-5' />}
              title='Orders'
              subtitle='Manage orders and track fulfilment'
              count={
                <span className='rounded-md px-2.5 py-1 text-base font-semibold text-muted-foreground tabular-nums'>
                  {totalOrders} total
                </span>
              }
              actions={
                <>
                  <Button
                    variant='outline'
                    onClick={() => getOrderList()}
                    className='border-border hover:bg-muted'>
                    <RefreshCw className='w-4 h-4 mr-2' />
                    Refresh
                  </Button>
                  {hasRequiredPermission("order", "create") && (
                    <Button
                      onClick={() => navigate("/order/create")}
                      className='bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg'>
                      <PlusCircle className='w-5 h-5 mr-2' />
                      Create Order
                    </Button>
                  )}
                </>
              }
            />

            {/* Stats Cards */}
            <div className=' grid-cols-2 lg:grid-cols-4 gap-4 mt-6 hidden'>
                  <Card className='bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0'>
                    <CardContent className='p-4'>
                      <div className='flex items-center justify-between'>
                        <div>
                          <p className='text-blue-100 text-sm font-medium'>
                            Total Orders
                          </p>
                          <p className='text-2xl font-bold'>{totalOrders}</p>
                        </div>
                        <ShoppingBag className='w-8 h-8 text-blue-200' />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className='bg-gradient-to-r from-green-500 to-green-600 text-white border-0'>
                    <CardContent className='p-4'>
                      <div className='flex items-center justify-between'>
                        <div>
                          <p className='text-green-100 text-sm font-medium'>
                            This Month
                          </p>
                          <p className='text-2xl font-bold'>
                            {orders?.length || 0}
                          </p>
                        </div>
                        <Calendar className='w-8 h-8 text-green-200' />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className='bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0'>
                    <CardContent className='p-4'>
                      <div className='flex items-center justify-between'>
                        <div>
                          <p className='text-purple-100 text-sm font-medium'>
                            Revenue
                          </p>
                          <p className='text-2xl font-bold'>
                            ৳
                            {orders
                              ? orders
                                  .reduce(
                                    (sum: number, order: IOrder) =>
                                      sum + (order.totalPrice || 0),
                                    0,
                                  )
                                  .toLocaleString()
                              : 0}
                          </p>
                        </div>
                        <DollarSign className='w-8 h-8 text-purple-200' />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className='bg-gradient-to-r from-orange-500 to-orange-600 text-white border-0'>
                    <CardContent className='p-4'>
                      <div className='flex items-center justify-between'>
                        <div>
                          <p className='text-orange-100 text-sm font-medium'>
                            Customers
                          </p>
                          <p className='text-2xl font-bold'>
                            {orders
                              ? new Set(
                                  orders.map(
                                    (o: IOrder) => o.customer?.phoneNumber,
                                  ),
                                ).size
                              : 0}
                          </p>
                        </div>
                        <Users className='w-8 h-8 text-orange-200' />
                      </div>
                    </CardContent>
                  </Card>
                </div>
          </div>

          {/* Filters Section */}
          <div className=' mb-2 md:mb-0 px-4 md:px-0'>
            <div className='md:hidden'>{renderStatusButtonView()}</div>
            <div className='hidden md:block'>{renderStatusTabsView()}</div>
          </div>

          {/* Search and Filters Bar */}
          <div className='mb-2 px-4 md:px-0'>
            <div className='flex flex-row sm:flex-row gap-4 items-center justify-between'>
              <div className='relative border border-border rounded-lg flex-1 max-w-full md:hidden'>
                <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4' />
                <Input
                  type='text'
                  placeholder='Search orders, customers, or order numbers...'
                  value={inputValue}
                  onChange={(event) => setInputValue(event.target.value)}
                  className='pl-10 pr-4 h-11 border-2 focus:border-blue-500 rounded-xl'
                />
              </div>
              <div className='flex items-center gap-3'>
                {hasSomePermissionsForPage("order", [
                  "edit",
                  "delete",
                  "documents",
                  "cancel",
                  "update_status",
                ]) &&
                  !selectedStatus.includes("return") &&
                  !!bulkOrders &&
                  bulkOrders.length > 0 && (
                    <div className='block md:hidden'>
                      {renderMobileBulkActionPanel()}
                    </div>
                  )}
              </div>
            </div>
          </div>

          {/* Sort + Reset + active filter chips */}
          {!isReturnView && (
            <div className='mb-2 px-4 md:px-0 space-y-2'>
              <div className='flex items-center justify-end gap-2'>
                <Select
                  value={sort ?? "none"}
                  onValueChange={(value) =>
                    setSort(value === "none" ? null : (value as SortOption))
                  }>
                  <SelectTrigger className='h-9 w-44 bg-background'>
                    <SelectValue placeholder='Sort' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='none'>Default order</SelectItem>
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant='outline'
                  size='sm'
                  disabled={activeFilterCount === 0}
                  onClick={resetOrderFilters}
                  title='Clear search, status and sorting'
                  className='h-9 gap-1.5'>
                  <RotateCcw className='h-3.5 w-3.5' />
                  Reset
                </Button>
              </div>

              {(selectedStatus || inputValue.trim() || sort) && (
                <div className='flex flex-wrap items-center gap-1.5'>
                  {selectedStatus && (
                    <span className='flex items-center gap-1 rounded-full bg-muted py-1 pl-3 pr-1 text-[11px] text-muted-foreground'>
                      Status: {selectedStatus}
                      <button
                        onClick={() => setSelectedStatus("")}
                        className='grid h-[16px] w-[16px] place-items-center rounded-full'>
                        <X className='h-2.5 w-2.5' />
                      </button>
                    </span>
                  )}
                  {inputValue.trim() && (
                    <span className='flex items-center gap-1 rounded-full bg-muted py-1 pl-3 pr-1 text-[11px] text-muted-foreground'>
                      Search: "{inputValue.trim()}"
                      <button
                        onClick={() => setInputValue("")}
                        className='grid h-[16px] w-[16px] place-items-center rounded-full'>
                        <X className='h-2.5 w-2.5' />
                      </button>
                    </span>
                  )}
                  {sort && (
                    <span className='flex items-center gap-1 rounded-full bg-muted py-1 pl-3 pr-1 text-[11px] text-muted-foreground'>
                      Sorted by: {SORT_OPTIONS.find((o) => o.value === sort)?.label}
                      <button
                        onClick={() => setSort(null)}
                        className='grid h-[16px] w-[16px] place-items-center rounded-full'>
                        <X className='h-2.5 w-2.5' />
                      </button>
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Main Content Grid */}
          <div className='grid grid-cols-1 xl:grid-cols-4 gap-4 md:gap-8'>
            {/* Orders List Section */}
            <div
              className={`xl:col-span-3 ${
                !selectedStatus.includes("return") &&
                !!bulkOrders &&
                bulkOrders.length > 0
                  ? "xl:col-span-3"
                  : "xl:col-span-4"
              }`}>
              {(!orders || orders.length < 1) && renderDesktopEmptyView()}
              {!!orders && orders.length > 0 && (
                <Card className='border-0 shadow-none overflow-hidden'>
                  {/* Desktop Table View */}
                  <div className='block'>
                    <CardHeader className='bg-background border-0  px-4 md:px-0 py-2  '>
                      <div className='flex items-center justify-between'>
                        <div>
                          <CardTitle className='flex items-center gap-2 text-foreground'>
                            <Grid3X3 className='w-5 h-5' />
                            Orders List
                          </CardTitle>
                        </div>
                        <div className='relative flex-1 max-w-md border border-border shadow-md rounded-lg'>
                          <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4' />
                          <Input
                            type='text'
                            placeholder='Search orders, customers, or order numbers...'
                            value={inputValue}
                            onChange={(event) =>
                              setInputValue(event.target.value)
                            }
                            className='pl-10 pr-4 h-9 border border-sidebar focus:border-sidebar rounded-md bg-background'
                          />
                        </div>
                      </div>
                    </CardHeader>

                    <div className='overflow-hidden'>
                      <ScrollArea className='h-[65vh] border  border-border rounded-lg'>
                        <Table
                          divClass='max-h-[65vh] overflow-y-auto'
                          className='relative'>
                          <TableHeader className='sticky top-0  border-b-2 border-border bg-sidebar'>
                            <TableRow className='w-full'>
                              {!selectedStatus.includes("return") && (
                                <TableHead className='w-12  bg-sidebar'>
                                  <input
                                    className='w-4 h-4 text-sidebar-foreground border-sidebar-foreground border rounded focus:ring-sidebar'
                                    type='checkbox'
                                    onChange={(event) => {
                                      const check = event?.target?.checked;
                                      setBulkOrders(
                                        check
                                          ? orders?.map(
                                              (order: IOrder) => order?.id,
                                            )
                                          : [],
                                      );
                                    }}
                                  />
                                </TableHead>
                              )}
                              <TableHead className='font-semibold bg-sidebar text-sidebar-foreground'>
                                <div className='flex items-center gap-2'>
                                  <Package className='w-4 h-4' />
                                  Order #
                                </div>
                              </TableHead>
                              <TableHead className='font-semibold bg-sidebar text-sidebar-foreground'>
                                <div className='flex items-center gap-2'>
                                  <Users className='w-4 h-4' />
                                  Customer
                                </div>
                              </TableHead>
                              <TableHead className='font-semibold bg-sidebar text-sidebar-foreground'>
                                <div className='flex items-center gap-2'>
                                  <Phone className='w-4 h-4' />
                                  Contact
                                </div>
                              </TableHead>
                              <TableHead className='font-semibold bg-sidebar text-sidebar-foreground'>
                                Status
                              </TableHead>
                              <TableHead className='font-semibold bg-sidebar text-sidebar-foreground hidden lg:table-cell'>
                                <div className='flex items-center gap-2'>
                                  <MapPin className='w-4 h-4' />
                                  Location
                                </div>
                              </TableHead>
                              <TableHead className='font-semibold bg-sidebar text-sidebar-foreground text-right'>
                                <div className='flex items-center gap-2 justify-end'>
                                  <DollarSign className='w-4 h-4' />
                                  Total
                                </div>
                              </TableHead>
                              <TableHead className='font-semibold bg-sidebar text-sidebar-foreground text-right hidden lg:table-cell'>
                                <div className='flex items-center gap-2 justify-end'>
                                  <CreditCard className='w-4 h-4' />
                                  Paid
                                </div>
                              </TableHead>
                              <TableHead className='font-semibold bg-sidebar text-sidebar-foreground text-right hidden lg:table-cell'>
                                Due
                              </TableHead>
                              <TableHead className='font-semibold bg-sidebar text-sidebar-foreground text-center hidden lg:table-cell'>
                                Fraud Risk
                              </TableHead>
                              <TableHead className='font-semibold bg-sidebar text-sidebar-foreground text-center'>
                                Information
                              </TableHead>
                              {hasRequiredPermission("order", "edit") && (
                                <TableHead className='font-semibold bg-sidebar text-sidebar-foreground text-center'>
                                  Edit
                                </TableHead>
                              )}
                              <TableHead className='font-semibold bg-sidebar text-sidebar-foreground text-center'>
                                Actions
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {displayOrders.map((order: IOrder, index: number) => (
                              <SingleItem
                                key={index}
                                order={order}
                                orderNumber={order?.orderNumber}
                                id={`${order?.id}`}
                                paid={order?.paid}
                                status={order?.status}
                                isBulkAdded={bulkOrders.includes(order?.id)}
                                fraudDetection={order?.fraudDetection}
                                handleBulkCheck={(val: boolean) => {
                                  val
                                    ? setBulkOrders([...bulkOrders, order?.id])
                                    : setBulkOrders(
                                        bulkOrders.filter(
                                          (b) => b !== order?.id,
                                        ),
                                      );
                                }}
                                district={order?.shipping.district}
                                totalPrice={order?.totalPrice ?? 0}
                                remaining={order?.remaining}
                                customerName={order?.customer?.name}
                                CustomerPhoneNumber={
                                  order?.customer?.phoneNumber
                                }
                                handleUpdateOrder={() => {
                                  setEditDialogOpen(true);
                                  setSelectedOrder(order);
                                }}
                                handleModifyProduct={() => {
                                  navigate(`/order/modify/${order?.id}`);
                                }}
                                handleReturnProducts={() => {
                                  setSelectedOrder(order);
                                  setIsReturnProduct(true);
                                }}
                                handleViewDetails={() => {
                                  setShowDetails(true);
                                  setSelectedOrder(order);
                                }}
                                deleteExistingOrder={deleteOrderData}
                                updatedAt={order?.timestamps?.updatedAt}
                              />
                            ))}
                          </TableBody>
                        </Table>
                      </ScrollArea>
                    </div>
                  </div>

                  {/* Pagination Footer */}
                  {inputValue === "" && (
                    <CardFooter className='bg-background border-0 pt-2'>
                      <div className='w-full flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4'>
                        <div className='text-sm text-foreground'>
                          Showing{" "}
                          <span className='font-semibold'>
                            {(Number(currentPageNum) - 1) * limit + 1}-
                            {Math.min(
                              Number(currentPageNum) * limit,
                              totalOrders,
                            )}
                          </span>{" "}
                          of{" "}
                          <span className='font-semibold'>{totalOrders}</span>{" "}
                          orders
                        </div>
                        <div className='flex items-center gap-2'>
                          <Select
                            value={`${limit}`}
                            onValueChange={(value: string) =>
                              setLimit(parseInt(value, 10))
                            }>
                            <SelectTrigger className='w-24'>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                <SelectLabel>Per page</SelectLabel>
                                <SelectItem value='10'>10</SelectItem>
                                <SelectItem value='50'>50</SelectItem>
                                <SelectItem value='100'>100</SelectItem>
                                <SelectItem value='150'>150</SelectItem>
                                <SelectItem value='200'>200</SelectItem>
                                <SelectItem value='500'>500</SelectItem>
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                          <div className='flex gap-1'>
                            <Button
                              disabled={currentPageNum < 2}
                              variant='outline'
                              size='sm'
                              onClick={() => updateCurrentPage(-1)}>
                              <ChevronLeft className='h-4 w-4' />
                            </Button>
                            <Button
                              disabled={currentPageNum >= totalPages}
                              variant='outline'
                              size='sm'
                              onClick={() => updateCurrentPage(1)}>
                              <ChevronRight className='h-4 w-4' />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardFooter>
                  )}
                </Card>
              )}
            </div>

            {/* Bulk Actions Sidebar */}
            {!selectedStatus.includes("return") &&
              !!bulkOrders &&
              bulkOrders.length > 0 && (
                <div className='xl:col-span-1 hidden md:block'>
                  {renderBulkActionPanel()}
                </div>
              )}
          </div>
        </div>
      </div>
    );
  };

  /**
   * renderOrderDetailsPanel — Redesigned
   * Clean, flat, professional. Fully responsive.
   *
   * Drop-in replacement for the inline render function.
   * All props/state (selectedOrder, showDetails, setShowDetails,
   * isCopied, handleCopy, handleGenerateInvoice, updateOrderStatus,
   * refresh, hasRequiredPermission, setCourierSelectorOpen,
   * setPendingStatusChange) must be in the parent component's scope.
   */

  const renderOrderDetailsPanel = () => {
    // ── Status config ─────────────────────────────────────────
    const STATUS_CONFIG: Record<
      string,
      { pill: string; icon: React.ElementType; label: string }
    > = {
      processing: {
        pill: "bg-blue-50 text-blue-800 border-blue-200",
        icon: RefreshCcw,
        label: "Processing",
      },
      shipped: {
        pill: "bg-purple-50 text-purple-800 border-purple-200",
        icon: Truck,
        label: "Shipped",
      },
      completed: {
        pill: "bg-green-50 text-green-800 border-green-200",
        icon: CheckCircle,
        label: "Completed",
      },
      cancel: {
        pill: "bg-red-50 text-red-800 border-red-200",
        icon: XCircle,
        label: "Cancelled",
      },
      cancelled: {
        pill: "bg-red-50 text-red-800 border-red-200",
        icon: XCircle,
        label: "Cancelled",
      },
      return: {
        pill: "bg-orange-50 text-orange-800 border-orange-200",
        icon: RotateCcw,
        label: "Returned",
      },
    };

    const status = selectedOrder?.status ?? "";
    const cfg = STATUS_CONFIG[status] ?? {
      pill: "bg-gray-50 text-gray-700 border-gray-200",
      icon: Package,
      label: status,
    };
    const StatusIcon = cfg.icon;

    const canEdit =
      hasRequiredPermission("order", "edit") &&
      !!selectedOrder &&
      !selectedOrder.status.includes("return");

    const isProcessing = selectedOrder?.status === "processing";
    const isShipped = selectedOrder?.status === "shipped";
    const isNotProcessing = selectedOrder?.status !== "processing";

    const subtotal = selectedOrder?.totalPrice ?? 0;
    const delivery = selectedOrder?.deliveryCharge ?? 0;
    const discount = selectedOrder?.discount ?? 0;
    const total = subtotal + delivery - discount;

    const customerInitial =
      selectedOrder?.customer.name?.charAt(0)?.toUpperCase() ?? "?";

    // ── Helpers ───────────────────────────────────────────────
    const Section = ({
      title,
      icon: Icon,
      iconBg,
      iconColor,
      children,
      trailing,
    }: {
      title: string;
      icon: React.ElementType;
      iconBg: string;
      iconColor: string;
      children: React.ReactNode;
      trailing?: React.ReactNode;
    }) => (
      <div className='rounded-xl border border-border bg-background overflow-hidden'>
        <div className='flex items-center gap-2.5 px-4 py-2.5 bg-muted/70 border-b border-border'>
          <span className={cn("p-1.5 rounded-lg", iconBg)}>
            <Icon className={cn("h-3.5 w-3.5", iconColor)} />
          </span>
          <span className='text-[12px] font-bold uppercase tracking-widest text-muted-foreground'>
            {title}
          </span>
          {trailing && <div className='ml-auto'>{trailing}</div>}
        </div>
        <div className='px-4 py-1'>{children}</div>
      </div>
    );

    const InfoRow = ({
      icon: Icon,
      label,
      value,
      valueClass,
    }: {
      icon?: React.ElementType;
      label: string;
      value: React.ReactNode;
      valueClass?: string;
    }) => (
      <div className='flex items-center justify-between gap-4 py-2.5 border-b border-border last:border-0'>
        <span className='flex items-center gap-1.5 text-xs font-medium text-muted-foreground shrink-0'>
          {Icon && <Icon className='h-3 w-3' />}
          {label}
        </span>
        <span
          className={cn(
            "text-sm font-semibold text-foreground text-right truncate",
            valueClass,
          )}>
          {value}
        </span>
      </div>
    );

    // ── Render ────────────────────────────────────────────────
    return (
      <Sheet open={showDetails} onOpenChange={setShowDetails}>
        <SheetContent
          className={cn(
            "flex flex-col gap-0 p-0",
            "w-full sm:max-w-md",
            "bg-muted border-l border-border",
          )}>
          {/* ── Header ── */}
          <div className='px-5 pt-5 pb-4 bg-background border-b border-border'>
            {/* Top row */}
            <div className='flex items-start justify-between gap-3'>
              <div className='flex items-start gap-3 min-w-0'>
                {/* Status-colored icon */}
                <div
                  className={cn(
                    "w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0",
                    status === "processing" && "bg-blue-50",
                    status === "shipped" && "bg-purple-50",
                    status === "completed" && "bg-green-50",
                    (status === "cancel" || status === "cancelled") &&
                      "bg-red-50",
                    status === "return" && "bg-orange-50",
                    !STATUS_CONFIG[status] && "bg-muted",
                  )}>
                  <StatusIcon
                    className={cn(
                      "h-4.5 w-4.5",
                      status === "processing" && "text-blue-600",
                      status === "shipped" && "text-purple-600",
                      status === "completed" && "text-green-600",
                      (status === "cancel" || status === "cancelled") &&
                        "text-red-600",
                      status === "return" && "text-orange-600",
                      !STATUS_CONFIG[status] && "text-muted-foreground",
                    )}
                  />
                </div>

                <div className='min-w-0'>
                  <h2 className='text-base font-semibold text-foreground leading-tight'>
                    Order #{selectedOrder?.orderNumber}
                  </h2>
                  <div className='flex items-center gap-2 mt-1.5 flex-wrap'>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-sm font-semibold border",
                        cfg.pill,
                      )}>
                      <StatusIcon className='h-2.5 w-2.5' />
                      {cfg.label}
                    </span>
                    <span className='text-xs font-medium text-muted-foreground'>
                      {dayjs(selectedOrder?.timestamps.createdAt).format(
                        "MMM D, YYYY",
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className='flex items-center gap-1.5 shrink-0'>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={() => handleGenerateInvoice()}
                  className='h-8 gap-1.5 text-xs border-border text-muted-foreground hover:text-foreground px-2.5'>
                  <Download className='h-3.5 w-3.5' />
                  <span className='hidden sm:inline'>Invoice</span>
                </Button>
                {canEdit && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size='sm'
                        variant='outline'
                        className='h-8 w-8 p-0 border-border'>
                        <MoreVertical className='h-3.5 w-3.5' />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align='end' className='w-48'>
                      <DropdownMenuLabel className='text-xs'>
                        Change status
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {isProcessing && (
                        <DropdownMenuItem
                          className='gap-2 text-xs'
                          onClick={() => {
                            setPendingStatusChange({
                              orderId: `${selectedOrder?.id}`,
                              status: "shipped",
                            });
                            setCourierSelectorOpen(true);
                          }}>
                          <Truck className='h-3.5 w-3.5 text-purple-600' />
                          Mark as shipped
                        </DropdownMenuItem>
                      )}
                      {isShipped && (
                        <DropdownMenuItem
                          className='gap-2 text-xs'
                          onClick={() =>
                            updateOrderStatus(
                              `${selectedOrder?.id}`,
                              "completed",
                              () => {
                                refresh();
                                setShowDetails(false);
                              },
                            )
                          }>
                          <CheckCircle className='h-3.5 w-3.5 text-green-600' />
                          Mark as completed
                        </DropdownMenuItem>
                      )}
                      {isNotProcessing && (
                        <DropdownMenuItem
                          className='gap-2 text-xs'
                          onClick={() =>
                            updateOrderStatus(
                              `${selectedOrder?.id}`,
                              "processing",
                              () => {
                                refresh();
                                setShowDetails(false);
                              },
                            )
                          }>
                          <Clock className='h-3.5 w-3.5 text-blue-600' />
                          Reset to processing
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </div>

            {/* Tracking ID bar */}
            <div className='mt-3 flex items-center gap-2 px-3 py-2 bg-muted border border-border rounded-lg'>
              <span className='text-sm font-semibold text-muted-foreground shrink-0'>
                Tracking ID
              </span>
              <code className='flex-1 text-xs font-mono font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded truncate'>
                {selectedOrder?.id}
              </code>
              <Button
                size='sm'
                variant='ghost'
                onClick={handleCopy}
                className='h-6 w-6 p-0 shrink-0'>
                {isCopied ? (
                  <Check className='h-3.5 w-3.5 text-green-600' />
                ) : (
                  <Clipboard className='h-3.5 w-3.5 text-muted-foreground' />
                )}
              </Button>
              {isCopied && (
                <span className='text-[12px] text-green-600 font-semibold shrink-0'>
                  Copied!
                </span>
              )}
            </div>

            {/* Inline quick-status buttons (permission-gated) */}
            {/* {canEdit && (
              <div className='mt-3 flex items-center gap-2 flex-wrap'>
                <span className='text-[12px] font-bold uppercase tracking-widest text-muted-foreground'>
                  Quick status
                </span>
                {isProcessing && (
                  <button
                    onClick={() => {
                      setPendingStatusChange({
                        orderId: `${selectedOrder?.id}`,
                        status: "shipped",
                      });
                      setCourierSelectorOpen(true);
                    }}
                    className='inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-sm font-semibold bg-purple-50 text-purple-800 border border-purple-200 hover:bg-purple-100 transition-colors'>
                    <Truck className='h-3 w-3' />
                    Mark as shipped
                  </button>
                )}
                {isShipped && (
                  <button
                    onClick={() =>
                      updateOrderStatus(
                        `${selectedOrder?.id}`,
                        "completed",
                        () => {
                          refresh();
                          setShowDetails(false);
                        },
                      )
                    }
                    className='inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-sm font-semibold bg-green-50 text-green-800 border border-green-200 hover:bg-green-100 transition-colors'>
                    <CheckCircle className='h-3 w-3' />
                    Mark as completed
                  </button>
                )}
                {isNotProcessing && (
                  <button
                    onClick={() =>
                      updateOrderStatus(
                        `${selectedOrder?.id}`,
                        "processing",
                        () => {
                          refresh();
                          setShowDetails(false);
                        },
                      )
                    }
                    className='inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-sm font-semibold bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 transition-colors'>
                    <Clock className='h-3 w-3' />
                    Reset to processing
                  </button>
                )}
              </div>
            )} */}
          </div>

          {/* ── Scrollable body ── */}
          <ScrollArea className='flex-1 min-h-0'>
            <div className='px-4 py-4 space-y-3'>
              {/* Order Items */}
              <Section
                title='Order items'
                icon={ShoppingBag}
                iconBg='bg-blue-50'
                iconColor='text-blue-600'
                trailing={
                  <span className='text-[12px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border'>
                    {selectedOrder?.products.length ?? 0} items
                  </span>
                }>
                <div className='py-1'>
                  {selectedOrder?.products.map((product, index) => (
                    <div
                      key={index}
                      className='flex items-start gap-2.5 py-3 border-b border-border last:border-0'>
                      {product?.thumbnail ? (
                        <img
                          src={product.thumbnail}
                          alt={product?.name ?? "Product"}
                          className='w-11 h-11 rounded-lg object-cover border border-border flex-shrink-0 bg-background'
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              PlaceHolderImage;
                          }}
                        />
                      ) : (
                        <div className='w-11 h-11 rounded-lg border border-dashed border-border bg-muted flex items-center justify-center flex-shrink-0'>
                          <Package className='h-4 w-4 text-muted-foreground' />
                        </div>
                      )}

                      <div className='flex-1 min-w-0'>
                        <p className='text-sm font-semibold text-foreground uppercase leading-snug mb-1 line-clamp-2'>
                          {product?.name}
                        </p>
                        <p className='text-[12px] text-muted-foreground mb-1.5'>
                          Qty: {product?.quantity}
                        </p>
                        {!!product?.variation && (
                          <span className='inline-flex items-center gap-1 text-[12px] font-semibold px-1.5 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-100'>
                            {[
                              product?.variation?.color,
                              product?.variation?.size,
                            ]
                              .filter(Boolean)
                              .join(" • ")}
                          </span>
                        )}
                      </div>

                      <div className='text-right shrink-0'>
                        <p className='text-sm font-bold text-foreground tabular-nums'>
                          ৳{product?.totalPrice}
                        </p>
                        <p className='text-[12px] text-muted-foreground mt-1 tabular-nums'>
                          ৳
                          {(product?.totalPrice / product?.quantity).toFixed(2)}{" "}
                          each
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>

              {/* Order Summary */}
              <Section
                title='Order summary'
                icon={DollarSign}
                iconBg='bg-emerald-50'
                iconColor='text-emerald-600'>
                <InfoRow label='Subtotal' value={`৳${subtotal}`} />
                <InfoRow icon={Truck} label='Delivery' value={`৳${delivery}`} />
                <InfoRow
                  label='Discount'
                  value={`− ৳${discount}`}
                  valueClass='text-emerald-700'
                />
                {/* Total bar */}
                <div className='flex items-center justify-between px-3 py-2.5 my-1 rounded-lg bg-gray-900 text-white'>
                  <span className='text-sm font-semibold'>Total</span>
                  <span className='text-sm font-bold tabular-nums'>
                    ৳{total}
                  </span>
                </div>
                <InfoRow
                  icon={CheckCircle}
                  label='Paid amount'
                  value={`৳${selectedOrder?.paid ?? 0}`}
                  valueClass='text-emerald-700'
                />
                <InfoRow
                  label='Remaining'
                  value={`৳${selectedOrder?.remaining ?? 0}`}
                  valueClass={
                    (selectedOrder?.remaining ?? 0) > 0
                      ? "text-red-600 font-bold"
                      : "text-emerald-700"
                  }
                />
              </Section>

              {/* Customer + Shipping — responsive 2-col */}
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                {/* Customer */}
                <Section
                  title='Customer'
                  icon={Users}
                  iconBg='bg-indigo-50'
                  iconColor='text-indigo-600'>
                  <div className='flex items-center gap-3 py-3'>
                    <Avatar className='h-9 w-9 shrink-0'>
                      <AvatarFallback className='bg-blue-50 text-blue-800 text-sm font-bold'>
                        {customerInitial}
                      </AvatarFallback>
                    </Avatar>
                    <div className='min-w-0'>
                      <p className='text-sm font-semibold text-foreground truncate'>
                        {selectedOrder?.customer.name}
                      </p>
                      <p className='flex items-center gap-1 text-xs font-medium text-muted-foreground mt-0.5'>
                        <Phone className='h-3 w-3 text-muted-foreground' />
                        {selectedOrder?.customer.phoneNumber}
                      </p>
                      {selectedOrder?.customer.email && (
                        <p className='flex items-center gap-1 text-xs font-medium text-muted-foreground mt-0.5 truncate'>
                          <Mail className='h-3 w-3 text-muted-foreground' />
                          {selectedOrder?.customer.email}
                        </p>
                      )}
                    </div>
                  </div>
                </Section>

                {/* Shipping */}
                <Section
                  title='Shipping address'
                  icon={MapPin}
                  iconBg='bg-green-50'
                  iconColor='text-green-600'>
                  <div className='py-3 space-y-2'>
                    <p className='text-sm font-semibold text-foreground'>
                      {selectedOrder?.shipping.division}
                    </p>
                    <p className='text-xs font-medium text-foreground'>
                      {selectedOrder?.shipping.district}
                    </p>
                    <p className='text-xs font-medium text-muted-foreground leading-relaxed'>
                      {selectedOrder?.shipping.address}
                    </p>
                  </div>
                </Section>
              </div>

              {/* Notes */}
              {selectedOrder?.notes && (
                <div className='rounded-xl border border-amber-100 bg-amber-50 px-4 py-3'>
                  <div className='flex items-center gap-2 mb-2'>
                    <AlertCircle className='h-3.5 w-3.5 text-amber-600' />
                    <span className='text-[12px] font-bold uppercase tracking-widest text-amber-700'>
                      Order notes
                    </span>
                  </div>
                  <p className='text-xs font-medium text-foreground leading-relaxed italic'>
                    "{selectedOrder.notes}"
                  </p>
                </div>
              )}

              <div className='h-1' />
            </div>
          </ScrollArea>

          {/* ── Footer ── */}
          <div className='shrink-0 px-4 py-3 bg-background border-t border-border flex items-center justify-between gap-3'>
            <div className='flex items-center gap-1.5 text-xs font-medium text-muted-foreground min-w-0'>
              <Clock className='h-3 w-3 shrink-0' />
              <span className='truncate'>
                Updated{" "}
                {dayjs(selectedOrder?.timestamps.updatedAt).format(
                  "MMM D, YYYY [at] h:mm A",
                )}
              </span>
            </div>
            <div className='flex gap-2 shrink-0'>
              <Button
                variant='outline'
                size='sm'
                className='text-xs border-border text-muted-foreground hover:text-foreground'
                onClick={() => setShowDetails(false)}>
                Close
              </Button>
              <Button
                size='sm'
                className='hidden text-xs bg-gray-900 hover:bg-gray-800 text-white gap-1.5'
                onClick={() => setShowDetails(false)}>
                <PencilLine className='h-3.5 w-3.5' />
                Edit order
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    );
  };

  const renderBulkActionPanel = () => {
    return (
      <div className='sticky top-8'>
        <Card className='border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-purple-50 shadow-lg'>
          <CardHeader className='bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-lg'>
            <CardTitle className='flex items-center gap-2 text-white'>
              <Settings className='w-5 h-5' />
              Bulk Actions
            </CardTitle>
            <CardDescription className='text-blue-100'>
              Perform actions on {bulkOrders?.length} selected orders
            </CardDescription>
          </CardHeader>
          <CardContent className='p-6 space-y-4'>
            {/* Generate Documents */}
            {hasRequiredPermission("order", "documents") && (
              <div className='space-y-2'>
                <div className='text-sm font-medium text-foreground'>
                  Documents
                </div>
                <Button
                  variant='outline'
                  className='w-full justify-start gap-2 bg-background hover:bg-muted border-border'
                  onClick={() =>
                    generateMultipleModernInvoicesAndDownloadZip(bulkOrders)
                  }>
                  <Download className='w-4 h-4 text-blue-600' />
                  Generate Invoices
                </Button>
              </div>
            )}

            {/* Courier Orders */}
            {hasRequiredPermission("order", "edit") && (
              <div className='space-y-2'>
                <div className='text-sm font-medium text-foreground'>
                  Courier Service
                </div>
                <Button
                  variant='outline'
                  className='w-full justify-start gap-2 bg-background hover:bg-muted border-border'
                  disabled={isBulkCreating}
                  onClick={async () => {
                    // Get order numbers from selected orders
                    const orderNumbers = orders
                      .filter((o) => bulkOrders.includes(o.id))
                      .map((o) => o.orderNumber);

                    await bulkCreateCourierOrders(orderNumbers, () => {
                      setBulkOrders([]);
                      refresh();
                    });
                  }}>
                  <PackageCheck className='w-4 h-4 text-purple-600' />
                  {isBulkCreating ? "Creating..." : "Create Courier Orders"}
                </Button>
              </div>
            )}

            {/* Status Changes */}
            {hasRequiredPermission("order", "update_status") && (
              <div className='space-y-2'>
                <div className='text-sm font-medium text-foreground'>
                  Change Status
                </div>
                <div className='grid grid-cols-1 gap-2'>
                  <Button
                    variant='default'
                    className='w-full justify-start gap-2 bg-blue-600 hover:bg-blue-700 text-white'
                    disabled={bulkOwnOnlyBlocked("update_status")}
                    onClick={() => {
                      setPendingBulkAction("shipped");
                      setBulkCourierSelectorOpen(true);
                    }}>
                    <TruckIcon className='w-4 h-4' />
                    Mark as Shipped
                  </Button>
                  <Button
                    variant='default'
                    className='w-full justify-start gap-2 bg-green-600 hover:bg-green-700 text-white'
                    disabled={bulkOwnOnlyBlocked("update_status")}
                    onClick={() => setBulkAction("complete")}>
                    <CheckCircle className='w-4 h-4' />
                    Mark as Complete
                  </Button>
                  <Button
                    variant='default'
                    className='w-full justify-start gap-2 bg-orange-600 hover:bg-orange-700 text-white'
                    disabled={bulkOwnOnlyBlocked("update_status")}
                    onClick={() => setBulkAction("processing")}>
                    <Clock className='w-4 h-4' />
                    Reset to Processing
                  </Button>
                  {bulkOwnOnlyBlocked("update_status") && (
                    <p className='text-xs text-amber-600'>
                      Own-only restriction: deselect orders you didn&apos;t
                      create.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Danger Zone */}
            <div className='space-y-2 pt-4 border-t border-border'>
              <div className='text-sm font-medium text-red-700 flex items-center gap-2'>
                <AlertCircle className='w-4 h-4' />
                Danger Zone
              </div>
              <div className='grid grid-cols-1 gap-2'>
                {hasRequiredPermission("order", "cancel") && (
                  <Button
                    variant='outline'
                    className='w-full justify-start gap-2 text-red-600 border-red-200 hover:bg-red-50'
                    disabled={bulkOwnOnlyBlocked("cancel")}
                    onClick={() => setBulkAction("cancel")}>
                    <XCircle className='w-4 h-4' />
                    Cancel Orders
                  </Button>
                )}
                {hasRequiredPermission("order", "delete") && (
                  <Button
                    variant='destructive'
                    className='w-full justify-start gap-2'
                    disabled={bulkOwnOnlyBlocked("delete")}
                    onClick={() => setBulkAction("delete")}>
                    <Trash2 className='w-4 h-4' />
                    Delete Orders
                  </Button>
                )}
                {(bulkOwnOnlyBlocked("cancel") ||
                  bulkOwnOnlyBlocked("delete")) && (
                  <p className='text-xs text-amber-600'>
                    Own-only restriction: deselect orders you didn&apos;t
                    create.
                  </p>
                )}
              </div>
            </div>
          </CardContent>
          <CardFooter className='bg-muted border-t px-6 py-4 rounded-b-lg'>
            <div className='text-sm text-muted-foreground flex items-center gap-2'>
              <div className='w-2 h-2 bg-blue-500 rounded-full animate-pulse'></div>
              {bulkOrders?.length} of {orders?.length} orders selected
            </div>
          </CardFooter>
        </Card>
      </div>
    );
  };

  const renderMobileBulkActionPanel = () => {
    return (
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant='outline' size='default'>
            <Settings className='size-5' />
          </Button>
        </DrawerTrigger>
        <DrawerContent className='p-6'>
          <DrawerHeader>
            <DrawerTitle>Bulk Action</DrawerTitle>
          </DrawerHeader>
          <div className='grid grid-cols-2 justify-center items-center gap-4 my-2'>
            {hasRequiredPermission("order", "documents") && (
              <Button
                variant='secondary'
                className='w-full'
                onClick={() => {
                  generateMultipleModernInvoicesAndDownloadZip(bulkOrders);
                }}>
                <File className='size-5 text-foreground mr-2' /> Generate Invoices
              </Button>
            )}

            {hasRequiredPermission("order", "edit") && (
              <Button
                variant='secondary'
                className='w-full'
                disabled={isBulkCreating}
                onClick={async () => {
                  const orderNumbers = orders
                    .filter((o) => bulkOrders.includes(o.id))
                    .map((o) => o.orderNumber);

                  await bulkCreateCourierOrders(orderNumbers, () => {
                    setBulkOrders([]);
                    refresh();
                  });
                }}>
                <PackageCheck className='size-5 text-foreground mr-2' />
                {isBulkCreating ? "Creating..." : "Create Courier"}
              </Button>
            )}

            {hasRequiredPermission("order", "update_status") && (
              <Button
                variant='default'
                className='w-full bg-blue-700'
                disabled={bulkOwnOnlyBlocked("update_status")}
                onClick={() => {
                  setPendingBulkAction("shipped");
                  setBulkCourierSelectorMobile(true);
                }}>
                <TruckIcon className='size-5 text-white mr-2' /> Shipped
              </Button>
            )}
            {hasRequiredPermission("order", "update_status") && (
              <Button
                variant='default'
                className='w-full bg-green-700'
                disabled={bulkOwnOnlyBlocked("update_status")}
                onClick={() => setBulkAction("complete")}>
                <CheckCircleIcon className='size-5 text-white mr-2' /> Complete
              </Button>
            )}
            {hasRequiredPermission("order", "update_status") && (
              <Button
                variant='default'
                className='w-full'
                disabled={bulkOwnOnlyBlocked("update_status")}
                onClick={() => setBulkAction("processing")}>
                <TimerReset className='size-5 text-white mr-2' /> Processing
              </Button>
            )}
            {hasRequiredPermission("order", "cancel") && (
              <Button
                variant='outline'
                className='w-full'
                disabled={bulkOwnOnlyBlocked("cancel")}
                onClick={() => setBulkAction("cancel")}>
                <MinusCircleIcon className='size-5 text-red-600 mr-2' /> Cancel
              </Button>
            )}
            {hasRequiredPermission("order", "delete") && (
              <Button
                variant='destructive'
                className='w-full'
                disabled={bulkOwnOnlyBlocked("delete")}
                onClick={() => setBulkAction("delete")}>
                <Trash2 className='size-5 text-white mr-2' /> Delete
              </Button>
            )}
            {(bulkOwnOnlyBlocked("cancel") ||
              bulkOwnOnlyBlocked("delete") ||
              bulkOwnOnlyBlocked("update_status")) && (
              <p className='col-span-2 text-xs text-amber-600 text-center'>
                Own-only restriction: deselect orders you didn&apos;t create.
              </p>
            )}
          </div>
          <DrawerFooter className='flex flex-row items-center border-t bg-muted/50 px-6 py-3'>
            <div className='text-xs text-muted-foreground'>
              {bulkOrders?.length} of {orders?.length} selected
            </div>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  };

  const renderBulkActionDrawer = () => {
    return (
      <Drawer
        open={
          !!bulkOrders &&
          bulkOrders?.length > 0 &&
          ["complete", "processing", "delete", "cancel"].includes(bulkAction)
        }>
        <DrawerContent className='p-20'>
          <DrawerHeader className='mx-auto'>
            <DrawerTitle>Are you absolutely sure?</DrawerTitle>
            <DrawerDescription>This action cannot be undone.</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter className='container'>
            <div className='flex justify-center items-center gap-6'>
              <DrawerClose>
                <Button
                  variant='destructive'
                  onClick={() => {
                    runBulkAction(bulkAction);
                    setBulkAction("");
                  }}>
                  I'm Sure
                </Button>
              </DrawerClose>
              <DrawerClose>
                <Button variant='outline' onClick={() => setBulkAction("")}>
                  Cancel
                </Button>
              </DrawerClose>
            </div>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  };

  const returnModal = () => {
    if (isMobile) {
      return (
        <Drawer
          open={isReturnProduct && !!selectedOrder}
          onOpenChange={(open) => setIsReturnProduct(open)}>
          <DrawerContent className='flex max-h-[88vh] flex-col overflow-hidden rounded-t-2xl border-t border-border shadow-[0_-8px_30px_rgba(0,0,0,0.12)] [&>div:first-child]:hidden'>
            {/* Header — mirrors the order-v2 ReturnOrderSheet header */}
            <DrawerHeader className='shrink-0 space-y-0 border-b border-border px-6 pb-5 pt-6 text-left'>
              <DrawerTitle className='flex items-center gap-3 text-foreground'>
                <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-900 shadow-sm'>
                  <RotateCcw className='h-[18px] w-[18px] text-white' />
                </div>
                <div className='flex min-w-0 flex-col'>
                  <span className='text-base font-semibold leading-tight'>
                    Process return
                  </span>
                  <DrawerDescription className='mt-0.5 text-xs text-muted-foreground'>
                    Order #{selectedOrder?.orderNumber}
                  </DrawerDescription>
                </div>
              </DrawerTitle>
            </DrawerHeader>

            {/* Body — content manages its own scroll + sticky footer */}
            <AdjustReturnProduct
              // @ts-ignore
              order={selectedOrder}
              handleClose={() => {
                refresh();
                setIsReturnProduct(false);
              }}
            />

            {/* Ghost close affordance for the drawer */}
            <DrawerClose asChild>
              <Button
                type='button'
                variant='ghost'
                size='icon'
                className='absolute right-3 top-3 h-8 w-8 rounded-full text-muted-foreground/70 hover:bg-muted hover:text-muted-foreground'>
                <X className='h-4 w-4' />
                <span className='sr-only'>Close</span>
              </Button>
            </DrawerClose>
          </DrawerContent>
        </Drawer>
      );
    }

    return (
      <Sheet
        open={isReturnProduct && !!selectedOrder}
        onOpenChange={(open) => setIsReturnProduct(open)}>
        <SheetContent className='flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl'>
          {/* Header — identical to order-v2's ReturnOrderSheet */}
          <SheetHeader className='space-y-0 border-b border-border px-6 pb-5 pt-6'>
            <SheetTitle className='flex items-center gap-3 text-foreground'>
              <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-900 shadow-sm'>
                <RotateCcw className='h-[18px] w-[18px] text-white' />
              </div>
              <div className='flex min-w-0 flex-col'>
                <span className='text-base font-semibold leading-tight'>
                  Process return
                </span>
                <SheetDescription className='mt-0.5 text-xs text-muted-foreground'>
                  Order #{selectedOrder?.orderNumber}
                </SheetDescription>
              </div>
            </SheetTitle>
          </SheetHeader>

          {/* Body — content manages its own scroll + sticky footer */}
          <AdjustReturnProduct
            // @ts-ignore
            order={selectedOrder}
            handleClose={() => {
              refresh();
              setIsReturnProduct(false);
            }}
          />
        </SheetContent>
      </Sheet>
    );
  };

  const mainView = () => {
    if (isReturnView) {
      return renderReturnOrdersView();
    }

    if (orderFetching) {
      return (
        <>
          {/* Mobile Loading */}
          <div className='sm:hidden'>
            <MobileEmptyState type='loading' />
          </div>

          {/* Desktop Loading */}
          <div className='hidden sm:flex min-h-[80vh] bg-muted items-center justify-center'>
            <Card className='w-full max-w-md mx-4'>
              <CardContent className='flex flex-col items-center justify-center py-16 text-center'>
                <div className='w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-6'>
                  <ConveyorLoop className='w-8 h-8 text-blue-600' />
                </div>
                <h3 className='text-xl font-semibold text-foreground mb-2'>
                  Loading Orders
                </h3>
                <p className='text-muted-foreground mb-6'>
                  Please wait while we fetch your order data...
                </p>
                <div className='space-y-2 w-full'>
                  <Skeleton className='h-4 w-3/4 mx-auto' />
                  <Skeleton className='h-4 w-1/2 mx-auto' />
                  <Skeleton className='h-4 w-2/3 mx-auto' />
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      );
    } else {
      return (
        <>
          {renderMobileView()}
          {renderDesktopView()}
        </>
      );
    }
  };

  const renderReturnOrdersView = () => {
    return (
      <div className='min-h-screen md:min-h-[80vh] bg-background'>
        <div className='max-w-full mx-auto px-0 sm:px-6 lg:px-8'>
          {/* Header Section */}
          <div className='mb-2 px-4 md:px-0'>
            <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6'>
              <div className='space-y-2'>
                <div className='flex items-center gap-3'>
                  <div className='w-6 h-6 md:w-12 md:h-12 bg-gradient-to-r from-orange-500 to-amber-600 rounded-xl flex items-center justify-center'>
                    <RotateCcw className='w-4 h-4 md:w-6 md:h-6 text-white' />
                  </div>
                  <div>
                    <h1 className='text-lg md:text-3xl font-bold text-foreground'>
                      Return Orders
                    </h1>
                    <p className='text-muted-foreground hidden md:block'>
                      Manage returns and process refunds
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Return Order Stats */}
          {hasRequiredPermission("report", "view") && (
            <div className='mb-4 px-4 md:px-0'>
              <ReturnOrderStats stats={returnOrderStats} />
            </div>
          )}

          {/* Search + Actions Bar */}
          <div className='mb-2 px-4 md:px-0'>
            <div className='flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between'>
              <div className='relative flex-1 max-w-md'>
                <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4' />
                <Input
                  type='text'
                  placeholder='Search return orders, customers, or order numbers...'
                  value={returnSearchQuery}
                  onChange={(event) => setReturnSearchQuery(event.target.value)}
                  className='pl-10 pr-4 h-10 border-2 focus:border-orange-500 rounded-xl'
                />
              </div>
              <div className='flex items-center gap-2'>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => {
                    getReturnOrderList();
                    fetchReturnOrderStats();
                  }}
                  className='border-border hover:bg-muted'>
                  <RefreshCw className='w-4 h-4 mr-1.5' />
                  Refresh
                </Button>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => setIsReturnView(false)}
                  className='border-orange-300 text-orange-700 hover:bg-orange-50'>
                  <ShoppingBag className='w-4 h-4 mr-1.5' />
                  Back to Orders
                </Button>
              </div>
            </div>
          </div>

          {/* Return Orders List */}
          <div className='px-4 md:px-0'>
            {returnOrderFetching ? (
              <InlineLoader
                domain='orders'
                text='Loading Return Orders'
                className='py-12'
              />
            ) : (
              <>
                <ReturnOrderList
                  returnOrders={returnOrders}
                  onViewDetails={(order) => {
                    setSelectedReturnOrder(order);
                    setShowReturnDetails(true);
                  }}
                />

                {/* Pagination */}
                {returnOrders.length > 0 && (
                  <div className='mt-4 flex items-center justify-between'>
                    <div className='text-sm text-muted-foreground'>
                      Showing{" "}
                      <span className='font-semibold'>
                        {(returnCurrentPage - 1) * limit + 1}-
                        {Math.min(returnCurrentPage * limit, totalReturnOrders)}
                      </span>{" "}
                      of{" "}
                      <span className='font-semibold'>{totalReturnOrders}</span>{" "}
                      return orders
                    </div>
                    <div className='flex items-center gap-2'>
                      <Select
                        value={`${limit}`}
                        onValueChange={(value: string) =>
                          setLimit(parseInt(value, 10))
                        }>
                        <SelectTrigger className='w-24'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Per page</SelectLabel>
                            <SelectItem value='10'>10</SelectItem>
                            <SelectItem value='50'>50</SelectItem>
                            <SelectItem value='100'>100</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <div className='flex gap-1'>
                        <Button
                          disabled={returnCurrentPage < 2}
                          variant='outline'
                          size='sm'
                          onClick={() =>
                            setReturnCurrentPage(returnCurrentPage - 1)
                          }>
                          <ChevronLeft className='h-4 w-4' />
                        </Button>
                        <Button
                          disabled={returnCurrentPage >= returnTotalPages}
                          variant='outline'
                          size='sm'
                          onClick={() =>
                            setReturnCurrentPage(returnCurrentPage + 1)
                          }>
                          <ChevronRight className='h-4 w-4' />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Return Order Detail Panel */}
        <ReturnOrderDetailPanel
          isOpen={showReturnDetails}
          onClose={() => setShowReturnDetails(false)}
          returnOrder={selectedReturnOrder}
          onViewOriginalOrder={() => {
            if (selectedReturnOrder?.originalOrderNumber) {
              showOrderModal(selectedReturnOrder.originalOrderNumber);
            }
          }}
        />
      </div>
    );
  };

  const handleCourierSelection = async (courierProvider: CourierProvider) => {
    if (pendingStatusChange) {
      await updateOrderStatus(
        pendingStatusChange.orderId,
        pendingStatusChange.status,
        () => {
          refresh();
          setShowDetails(false);
        },
        courierProvider,
      );
      setPendingStatusChange(null);
      setCourierSelectorOpen(false);
      setCourierSelectorMobile(false);
    }
  };

  const handleBulkCourierSelection = async (courierProvider: string) => {
    if (pendingBulkAction) {
      runBulkAction(pendingBulkAction, courierProvider);
      setPendingBulkAction("");
      setBulkCourierSelectorOpen(false);
      setBulkCourierSelectorMobile(false);
    }
  };

  return (
    <>
      {mainView()}
      {renderBulkActionDrawer()}
      {returnModal()}

      {renderOrderDetailsPanel()}

      {/* ── Edit order panel ──────────────────────────────── */}
      <EditOrderPanelContent
        key={editSheetKey}
        selectedOrder={selectedOrder}
        isEditDialogOpen={isEditDialogOpen}
        setEditDialogOpen={setEditDialogOpen}
        editOrderData={editOrderData}
        refreshOrders={() => console.log("refreshed")}
      />

      {/* Courier Selector Dialog for Desktop */}
      <CourierSelector
        open={courierSelectorOpen}
        onOpenChange={(open) => {
          setCourierSelectorOpen(open);
          if (!open) setPendingStatusChange(null);
        }}
        onConfirm={handleCourierSelection}
        isMobile={false}
      />

      {/* Courier Selector Drawer for Mobile */}
      <CourierSelector
        open={courierSelectorMobile}
        onOpenChange={(open) => {
          setCourierSelectorMobile(open);
          if (!open) setPendingStatusChange(null);
        }}
        onConfirm={handleCourierSelection}
        isMobile={true}
      />

      {/* Bulk Courier Selector Dialog for Desktop */}
      <CourierSelector
        open={bulkCourierSelectorOpen}
        onOpenChange={(open) => {
          setBulkCourierSelectorOpen(open);
          if (!open) setPendingBulkAction("");
        }}
        onConfirm={handleBulkCourierSelection}
        isMobile={false}
      />

      {/* Bulk Courier Selector Drawer for Mobile */}
      <CourierSelector
        open={bulkCourierSelectorMobile}
        onOpenChange={(open) => {
          setBulkCourierSelectorMobile(open);
          if (!open) setPendingBulkAction("");
        }}
        onConfirm={handleBulkCourierSelection}
        isMobile={true}
      />
    </>
  );
};

export default OrderList;
