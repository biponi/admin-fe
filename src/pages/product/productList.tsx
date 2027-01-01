import {
  BarChartHorizontalBig,
  ChevronLeft,
  ChevronRight,
  Grid2X2,
  Image,
  List,
  PlusCircle,
  Package,
  Search,
  MoreHorizontal,
  ShoppingBag,
  Archive,
  Activity,
  FilePieChart,
  X,
  RefreshCw,
  FolderTree,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Info,
  Tag,
  Percent,
} from "lucide-react";
import { InlineLoader } from "@/components/loaders";
import { Button } from "../../components/ui/button";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { useProductList, EMPTY_META_FILTER } from "./hooks/useProductList";
import MetaFilterPopover from "./components/MetaFilterPopover";
import SingleItem from "./components/singleProductList";
import EmptyView from "../../coreComponents/emptyView";
import {
  CategoryStockSummary,
  IProduct,
  StockSummaryResponse,
} from "./interface";
import useCategory from "./hooks/useCategory";
import { useEffect, useState, useCallback, useRef } from "react";
import { Input } from "../../components/ui/input";
import useDebounce from "../../customHook/useDebounce";
import { useNavigate } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import SingleProductCardItem from "./components/singleProductCard";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../components/ui/tooltip";
import { getProductSummary } from "../../api/product";
import { errorToast } from "../../utils/toast";
import { Progress } from "../../components/ui/progress";
import {
  Sheet as SheetContainer,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../../components/ui/sheet";
import useRoleCheck from "../auth/hooks/useRoleCheck";
import CategoryFilterDropdown from "./components/FilterByCategory";
import MobileProductCard from "./components/MobileProductCard";
import { MobileProductSortSheet } from "./components/MobileProductSortSheet";
import { MobileMetaFilterSheet } from "./components/MobileMetaFilterSheet";
import { MobileProductBottomNav } from "./components/MobileProductBottomNav";
import { MobileStatusDrawer } from "./components/MobileStatusDrawer";
import { MobileCategoryDrawer } from "./components/MobileCategoryDrawer";
import type { SortField, SortOrder } from "./hooks/useProductList";
import { MobileProductSearch } from "./components/MobileProductSearch";
import { cn } from "@/lib/utils";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const formatNumber = (num: number | undefined): string => {
  if (num === undefined || num === null) return "0";
  return Number(num) % 1 < 1
    ? Math.floor(num).toLocaleString()
    : num.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
};

// ─── Tab Config ───────────────────────────────────────────────────────────────

type TabKey = "all" | "active" | "inactive" | "instock" | "outofstock";

const TAB_CONFIG: {
  value: TabKey;
  label: string;
  emptyTitle: string;
  emptyDescription: string;
  badgeClass: string;
  filter: (p: IProduct) => boolean;
}[] = [
  {
    value: "all",
    label: "All",
    badgeClass: "bg-muted text-muted-foreground",
    emptyTitle: "No products found",
    emptyDescription: "Add your first product to get started",
    filter: () => true,
  },
  {
    value: "active",
    label: "Active",
    badgeClass: "bg-emerald-100 text-emerald-700",
    emptyTitle: "No active products",
    emptyDescription: "All products are currently inactive",
    filter: (p) => p.active,
  },
  {
    value: "inactive",
    label: "Inactive",
    badgeClass: "bg-orange-100 text-orange-700",
    emptyTitle: "No inactive products",
    emptyDescription: "All products are active — great!",
    filter: (p) => !p.active,
  },
  {
    value: "instock",
    label: "In Stock",
    badgeClass: "bg-blue-100 text-blue-700",
    emptyTitle: "No products in stock",
    emptyDescription: "Time to restock your inventory",
    filter: (p) => p.quantity > 0,
  },
  {
    value: "outofstock",
    label: "Out of Stock",
    badgeClass: "bg-red-100 text-red-600",
    emptyTitle: "All products are stocked",
    emptyDescription: "Your inventory is in great shape",
    filter: (p) => p.quantity <= 0,
  },
];

// ─── Stat Card ────────────────────────────────────────────────────────────────

const StatCard: React.FC<{
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  accent: string;
  info?: { title: string; description: string; formula?: string };
}> = ({ title, value, description, icon, accent, info }) => (
  <div
    className={`relative overflow-hidden rounded-xl border bg-background p-4 ${accent}`}>
    <div className='flex items-start justify-between gap-2'>
      <div className='min-w-0'>
        <p className='text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1'>
          {title}
          {info && (
            // Local provider: ModernLayout doesn't wrap the app in TooltipProvider
            <TooltipProvider delayDuration={150}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    role='button'
                    tabIndex={0}
                    aria-label={`About ${title}`}
                    className='shrink-0 inline-flex items-center justify-center rounded-full text-muted-foreground hover:text-indigo-600 transition-colors cursor-help align-middle'>
                    <Info className='h-3 w-3' />
                  </span>
                </TooltipTrigger>
                <TooltipContent
                  side='bottom'
                  align='start'
                  sideOffset={6}
                  className='w-72 p-0 bg-background border border-border shadow-lg'>
                  <div className='border-b border-border px-3 py-2'>
                    <h4 className='text-xs font-semibold text-foreground'>
                      {info.title}
                    </h4>
                  </div>
                  <div className='px-3 py-2 space-y-2'>
                    <p className='text-[11px] text-muted-foreground leading-relaxed'>
                      {info.description}
                    </p>
                    {info.formula && (
                      <div className='bg-muted rounded-md px-2 py-1.5'>
                        <p className='text-[9px] font-medium text-muted-foreground uppercase tracking-wide mb-0.5'>
                          How it&apos;s calculated
                        </p>
                        <p className='text-[10px] text-foreground font-mono leading-relaxed'>
                          {info.formula}
                        </p>
                      </div>
                    )}
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </p>
        <p className='text-2xl font-bold text-foreground leading-tight'>
          {value}
        </p>
        <p className='text-[11px] text-muted-foreground mt-1 truncate'>{description}</p>
      </div>
      <div className='shrink-0 w-9 h-9 rounded-lg flex items-center justify-center bg-muted border border-border'>
        {icon}
      </div>
    </div>
  </div>
);

// ─── Table skeleton overlay ───────────────────────────────────────────────────

const TableLoadingOverlay: React.FC = () => (
  <div className='absolute inset-0 bg-background/70 backdrop-blur-[1px] z-20 flex items-start pt-12 justify-center'>
    <InlineLoader domain='products' text='Loading Products' className='py-0' />
  </div>
);

const TableRowSkeleton: React.FC = () => (
  <tr className='border-b border-border animate-pulse'>
    <td className='py-3 px-4 w-12'>
      <div className='w-9 h-9 rounded-lg bg-muted' />
    </td>
    <td className='py-3 px-4'>
      <div className='space-y-1.5'>
        <div className='h-3.5 w-36 bg-muted rounded' />
        <div className='h-2.5 w-20 bg-muted rounded' />
      </div>
    </td>
    <td className='py-3 px-4'>
      <div className='h-3 w-20 bg-muted rounded' />
    </td>
    <td className='py-3 px-4'>
      <div className='h-3 w-16 bg-muted rounded' />
    </td>
    <td className='py-3 px-4'>
      <div className='h-3 w-12 bg-muted rounded' />
    </td>
    <td className='py-3 px-4'>
      <div className='h-3 w-10 bg-muted rounded' />
    </td>
    <td className='py-3 px-4'>
      <div className='h-3 w-14 bg-muted rounded' />
    </td>
    <td className='py-3 px-4'>
      <div className='h-3 w-20 bg-muted rounded' />
    </td>
    <td className='py-3 px-4 w-10'>
      <div className='w-5 h-5 rounded bg-muted' />
    </td>
  </tr>
);

// ─── Mobile Stat Strip ────────────────────────────────────────────────────────

const MobileStatStrip: React.FC<{ summary: StockSummaryResponse | null }> = ({
  summary,
}) => {
  const items = [
    {
      label: "Active",
      value: formatNumber(summary?.totalActiveProductType),
      color: "text-emerald-600",
    },
    {
      label: "Stock",
      value: formatNumber(summary?.totalActiveProducts),
      color: "text-blue-600",
    },
    {
      label: "Variants",
      value: formatNumber(summary?.totalActiveProductVariations),
      color: "text-violet-600",
    },
    {
      label: "Value",
      value: summary
        ? `৳${formatNumber(summary.totalActiveProductPrice)}`
        : "—",
      color: "text-amber-600",
    },
  ];
  return (
    <div className='grid grid-cols-4 gap-px bg-muted rounded-xl overflow-hidden border border-border'>
      {items.map((item, i) => (
        <div key={i} className='bg-background px-2 py-2.5 text-center'>
          <p className={`text-sm font-bold ${item.color} leading-tight`}>
            {item.value}
          </p>
          <p className='text-[9px] text-muted-foreground font-medium mt-0.5 uppercase tracking-wide'>
            {item.label}
          </p>
        </div>
      ))}
    </div>
  );
};

// ─── Mobile Tab Pill ──────────────────────────────────────────────────────────

const MobileTabPills: React.FC<{
  selectedTab: string;
  onTabChange: (tab: string) => void;
  counts: Record<string, number>;
}> = ({ selectedTab, onTabChange, counts }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={scrollRef}
      className='flex gap-2 overflow-x-auto scrollbar-hide pb-0.5 px-4'>
      {TAB_CONFIG.map(({ value, label, badgeClass }) => {
        const active = selectedTab === value;
        return (
          <button
            key={value}
            onClick={() => onTabChange(value)}
            className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              active
                ? "bg-zinc-900 text-white shadow-sm"
                : "bg-background text-muted-foreground border border-border"
            }`}>
            {label}
            <span
              className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center ${active ? "bg-white/20 text-white" : badgeClass}`}>
              {counts[value]}
            </span>
          </button>
        );
      })}
    </div>
  );
};

// ─── Mobile Empty ─────────────────────────────────────────────────────────────

const MobileEmptyState: React.FC<{
  type: "no-products" | "no-results";
  searchQuery?: string;
  hasCreatePermission?: boolean;
  onCreateProduct?: () => void;
  onClearFilters?: () => void;
}> = ({
  type,
  searchQuery,
  hasCreatePermission,
  onCreateProduct,
  onClearFilters,
}) => (
  <div className='flex flex-col items-center justify-center py-16 px-6 text-center'>
    <div className='w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4'>
      {type === "no-products" ? (
        <Package className='w-7 h-7 text-muted-foreground' />
      ) : (
        <Search className='w-7 h-7 text-muted-foreground' />
      )}
    </div>
    <h3 className='text-base font-semibold text-foreground mb-1'>
      {type === "no-products" ? "No products yet" : "No results found"}
    </h3>
    <p className='text-sm text-muted-foreground mb-5'>
      {type === "no-products"
        ? "Add your first product to start managing inventory."
        : searchQuery
          ? `No products match "${searchQuery}"`
          : "Try adjusting your filters."}
    </p>
    {type === "no-products" && hasCreatePermission && onCreateProduct && (
      <button
        onClick={onCreateProduct}
        className='inline-flex items-center gap-2 bg-indigo-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl'>
        <PlusCircle className='w-4 h-4' /> Add Product
      </button>
    )}
    {type === "no-results" && onClearFilters && (
      <button
        onClick={onClearFilters}
        className='inline-flex items-center gap-2 bg-muted text-foreground text-sm font-semibold px-4 py-2.5 rounded-xl'>
        Clear filters
      </button>
    )}
  </div>
);

// ─── Mobile Pagination ────────────────────────────────────────────────────────

const MobilePagination: React.FC<{
  currentPageNum: number;
  totalPages: number;
  totalProducts: number;
  limit: number;
  onPrev: () => void;
  onNext: () => void;
  onLimitChange: (limit: number) => void;
}> = ({
  currentPageNum,
  totalPages,
  totalProducts,
  limit,
  onPrev,
  onNext,
  onLimitChange,
}) => (
  <div className='bg-background border-t border-border px-4 py-3'>
    <div className='flex items-center justify-between'>
      <button
        disabled={currentPageNum < 2}
        onClick={onPrev}
        className='flex items-center gap-1.5 text-sm font-medium text-muted-foreground disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 transition-transform'>
        <ChevronLeft className='h-4 w-4' /> Prev
      </button>
      <div className='text-center'>
        <p className='text-xs font-semibold text-foreground'>
          {currentPageNum} / {totalPages}
        </p>
        <p className='text-[10px] text-muted-foreground'>
          {Math.max(1, (currentPageNum - 1) * limit + 1)}–
          {Math.min(currentPageNum * limit, totalProducts)} of {totalProducts}
        </p>
      </div>
      <button
        disabled={currentPageNum >= totalPages}
        onClick={onNext}
        className='flex items-center gap-1.5 text-sm font-medium text-muted-foreground disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 transition-transform'>
        Next <ChevronRight className='h-4 w-4' />
      </button>
    </div>
    <div className='flex items-center justify-center mt-2 pt-2 border-t border-border'>
      <span className='text-[10px] text-muted-foreground mr-1.5'>Per page</span>
      <Select
        value={`${limit}`}
        onValueChange={(v) => onLimitChange(parseInt(v, 10))}>
        <SelectTrigger className='h-6 w-[60px] text-[10px] rounded-md border-border'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {["20", "50", "70", "100"].map((v) => (
            <SelectItem key={v} value={v} className='text-[10px]'>
              {v}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  </div>
);

// ─── Mobile Loading Skeleton ──────────────────────────────────────────────────

const MobileLoadingSkeleton: React.FC = () => (
  <div className='px-4 grid grid-cols-2 gap-2.5'>
    {[...Array(6)].map((_, i) => (
      <div
        key={i}
        className='bg-background rounded-xl border border-border overflow-hidden animate-pulse'>
        <div className='aspect-[4/3] bg-muted' />
        <div className='p-2.5 space-y-2'>
          <div className='h-3.5 bg-muted rounded w-4/5' />
          <div className='h-3 bg-muted rounded w-3/5' />
          <div className='flex gap-1.5'>
            <div className='flex-1 h-6 bg-muted rounded-lg' />
            <div className='flex-1 h-6 bg-muted rounded-lg' />
          </div>
        </div>
      </div>
    ))}
  </div>
);

// ─── ProductList ──────────────────────────────────────────────────────────────

interface Props {
  handleEditProduct: (id: string) => void;
}

const ProductList: React.FC<Props> = ({ handleEditProduct }) => {
  const {
    limit,
    setLimit,
    productFetching,
    products,
    currentPageNum,
    totalPages,
    refreshList,
    totalProducts,
    setSearchQuery,
    searchQuery,
    updateCurrentPage,
    selectedCategory,
    deleteProductData,
    setSelectedCategory,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    activeOnly,
    setActiveOnly,
    metaFilter,
    setMetaFilter,
    metaSearch,
    setMetaSearch,
    hasMetaFilter,
  } = useProductList();

  const navigate = useNavigate();
  const { hasRequiredPermission } = useRoleCheck();
  const hasSummaryPermission = hasRequiredPermission("product", "summary");
  const [inputValue, setInputValue] = useState<string>("");
  const { categories, fetchCategories } = useCategory();
  const debounceHandler = useDebounce(inputValue, 500);

  const [viewType, setViewType] = useState<"list" | "grid" | "tree">("tree");
  const [summary, setSummary] = useState<StockSummaryResponse | null>(null);
  const [selectedTab, setSelectedTab] = useState<TabKey>("all");
  const [mobileSelectedTab, setMobileSelectedTab] = useState<TabKey>("all");
  const [showKeyboardSearch, setShowKeyboardSearch] = useState(false);
  const [showMetaSheet, setShowMetaSheet] = useState(false);
  const [showCategoryDrawer, setShowCategoryDrawer] = useState(false);
  const [showSortSheet, setShowSortSheet] = useState(false);
  const [showStatusDrawer, setShowStatusDrawer] = useState(false);
  // ← KEY: separate "table only" loading state so page chrome never re-mounts
  const [isTableLoading, setIsTableLoading] = useState(false);

  // Sort field labels for desktop dropdown
  const SORT_FIELD_LABELS: Record<SortField, string> = {
    priority: "Priority",
    createdAt: "Created",
    updatedAt: "Updated",
    name: "Name",
    price: "Price",
    quantity: "Stock",
    outofstock: "Out of Stock",
  };

  const handleMobileSort = (field: SortField, order: SortOrder) => {
    setSortBy(field);
    setSortOrder(order);
  };

  const handleViewProductDetails = (id: string) => navigate(`/products/${id}`);

  const getProductSummaryDetails = async () => {
    const response = await getProductSummary();
    if (response?.success) setSummary(response?.data);
    else {
      errorToast(
        response?.error ?? "Something went wrong. Please try again",
        "top-center",
      );
      setSummary(null);
    }
  };

  useEffect(() => {
    fetchCategories();
    if (hasSummaryPermission) getProductSummaryDetails();
  }, []);
  useEffect(() => {
    setSearchQuery(inputValue);
  }, [debounceHandler]);

  // Sync desktop tab selection → activeOnly
  useEffect(() => {
    setActiveOnly(selectedTab !== "inactive");
  }, [selectedTab]);

  // Sync mobile tab selection → activeOnly
  useEffect(() => {
    setActiveOnly(mobileSelectedTab !== "inactive");
  }, [mobileSelectedTab]);

  // Whether the inactive tab is active (desktop or mobile)
  const isInactiveView =
    selectedTab === "inactive" || mobileSelectedTab === "inactive";

  // Wrap page-change to use table-only loading state
  const handlePageChange = useCallback(
    async (delta: number) => {
      setIsTableLoading(true);
      try {
        await updateCurrentPage(Number(delta));
      } finally {
        // give the products state time to settle
        setTimeout(() => setIsTableLoading(false), 400);
      }
    },
    [updateCurrentPage],
  );

  // Also track when productFetching transitions (for search/filter changes — those are fine to show overlay too)
  const prevFetching = useRef(productFetching);
  useEffect(() => {
    if (prevFetching.current && !productFetching) setIsTableLoading(false);
    prevFetching.current = productFetching;
  }, [productFetching]);

  // ── Summary stat data ──────────────────────────────────────────────────────

  const statCards = [
    {
      title: "Active Products",
      value: summary ? formatNumber(summary.totalActiveProductType) : "—",
      description: "Available for sale",
      icon: <Package className='h-4 w-4 text-blue-500' />,
      accent: "border-blue-100",
      key: "totalActiveProducts",
      total: summary?.totalActiveProductType,
      info: {
        title: "Active Products",
        description:
          "Count of active, non-deleted products in the catalog. Includes zero-stock products.",
        formula: "products where active = true and not soft-deleted",
      },
    },
    {
      title: "Total Stock",
      value: summary ? formatNumber(summary.totalActiveProducts) : "—",
      description: "Units in inventory",
      icon: <Archive className='h-4 w-4 text-emerald-500' />,
      accent: "border-emerald-100",
      key: "totalStock",
      total: summary?.totalActiveProducts,
      info: {
        title: "Total Stock",
        description:
          "Total sellable units across all products. For variant products, only active variants are counted.",
        formula:
          "Σ product quantity (variant products: Σ active variant quantity)",
      },
    },
    {
      title: "Variations",
      value: summary ? formatNumber(summary.totalActiveProductVariations) : "—",
      description: "Distinct variants",
      icon: <Activity className='h-4 w-4 text-violet-500' />,
      accent: "border-violet-100",
      key: "totalVariants",
      total: summary?.totalActiveProductVariations,
      info: {
        title: "Variations",
        description:
          "Number of variant combinations (size, color, etc.) across all active products.",
        formula: "Σ variation array sizes",
      },
    },
    {
      title: "Inventory Value",
      value: summary
        ? `৳${formatNumber(summary.totalActiveProductPrice)}`
        : "—",
      description: "Total valuation",
      icon: <FilePieChart className='h-4 w-4 text-amber-500' />,
      accent: "border-amber-100",
      prefix: "৳",
      key: "totalPrice",
      total: summary?.totalActiveProductPrice,
      info: {
        title: "Inventory Value",
        description:
          "Catalog value of all stock at list price, before any discounts are applied.",
        formula: "Σ (quantity × unit price) per product / variant",
      },
    },
    {
      title: "Discounted Value",
      value: summary
        ? `৳${formatNumber(summary.totalActiveProductDiscountedPrice)}`
        : "—",
      description: summary?.appliedCampaign
        ? `🏷 ${summary.appliedCampaign.title}`
        : "After all discounts",
      icon: <Tag className='h-4 w-4 text-rose-500' />,
      accent: "border-rose-100",
      prefix: "৳",
      key: "totalDiscountedPrice",
      total: summary?.totalActiveProductDiscountedPrice,
      info: {
        title: "Discounted Value",
        description:
          "What the current stock is worth after discounts. One discount applies per product, by priority: campaign first, then category, then the product's own discount.",
        formula:
          "Σ quantity × (price − unit discount); discount = campaign > category > product; % floored per unit",
      },
    },
    {
      title: "Discount Amount",
      value: summary
        ? `৳${formatNumber(summary.totalActiveProductDiscountAmount)}`
        : "—",
      description: "Total reduction applied",
      icon: <Percent className='h-4 w-4 text-orange-500' />,
      accent: "border-orange-100",
      prefix: "৳",
      key: "totalDiscountAmount",
      total: summary?.totalActiveProductDiscountAmount,
      info: {
        title: "Discount Amount",
        description:
          "Total discount reduction across all in-stock units, using the same discount priority as Discounted Value.",
        formula: "Σ quantity × unit discount (campaign > category > product)",
      },
    },
  ];

  // ── Tab counts ─────────────────────────────────────────────────────────────

  const tabCounts: Record<TabKey, number> = {
    all: products.length,
    active: products.filter((p: IProduct) => p.active).length,
    inactive: products.filter((p: IProduct) => !p.active).length,
    instock: products.filter((p: IProduct) => p.quantity > 0).length,
    outofstock: products.filter((p: IProduct) => p.quantity <= 0).length,
  };

  // ── Pagination select ──────────────────────────────────────────────────────

  const PaginationSelect = ({ className }: { className?: string }) => (
    <Select value={`${limit}`} onValueChange={(v) => setLimit(parseInt(v, 10))}>
      <SelectTrigger className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Per page</SelectLabel>
          {["10", "20", "50", "100", "150", "200"].map((v) => (
            <SelectItem key={v} value={v}>
              {v}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );

  // ── Category breakdown sheet ───────────────────────────────────────────────

  const renderCategoryBreakdown = () =>
    summary?.categories?.length ? (
      <SheetContainer>
        <SheetTrigger asChild>
          <Button variant='outline' size='sm' className='h-8 text-xs gap-1.5'>
            <BarChartHorizontalBig className='h-3.5 w-3.5' /> By Category
          </Button>
        </SheetTrigger>
        <SheetContent className='w-full sm:max-w-2xl overflow-y-auto'>
          <SheetHeader className='mb-5'>
            <SheetTitle className='flex items-center gap-2 text-base'>
              <BarChartHorizontalBig className='h-4 w-4 text-muted-foreground' />
              Category Breakdown
            </SheetTitle>
            <SheetDescription className='text-sm'>
              Inventory distribution across product categories
            </SheetDescription>
          </SheetHeader>
          <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
            {statCards.map(({ title, total, key, prefix }, i) => (
              <div key={i}>
                <h4 className='text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 pb-2 border-b'>
                  {title}
                </h4>
                <div className='space-y-3'>
                  {summary.categories.map(
                    (res: CategoryStockSummary, j: number) => {
                      const val = res[
                        key as keyof CategoryStockSummary
                      ] as number;
                      const pct = ((val / (total ?? 1)) * 100).toFixed(1);
                      return (
                        <div key={j} className='space-y-1.5'>
                          <div className='flex items-center justify-between'>
                            <span className='text-sm text-foreground font-medium truncate'>
                              {res.categoryName}
                            </span>
                            <span className='text-sm font-semibold text-foreground ml-2 shrink-0'>
                              {prefix}
                              {formatNumber(val)}
                            </span>
                          </div>
                          <Progress value={+pct} className='h-1.5' />
                          <div className='text-[10px] text-muted-foreground'>
                            {pct}% of total
                          </div>
                        </div>
                      );
                    },
                  )}
                </div>
              </div>
            ))}
          </div>
        </SheetContent>
      </SheetContainer>
    ) : null;

  // ── Table headers ──────────────────────────────────────────────────────────

  const TABLE_HEADERS = [
    "Product",
    "Category",
    "Price",
    "Variant",
    "Stock",
    "Sold | Returned",
    "Last Updated",
  ] as const;

  // ── Filtered products for current tab ─────────────────────────────────────

  const tabFilter =
    TAB_CONFIG.find((t) => t.value === selectedTab)?.filter ?? (() => true);
  const filteredProducts = products.filter(tabFilter);
  const mobileTabFilter =
    TAB_CONFIG.find((t) => t.value === mobileSelectedTab)?.filter ??
    (() => true);
  const mobileFilteredProducts = products.filter(mobileTabFilter);

  // Active filters surfaced as clearable chips on the mobile bottom nav
  const mobileActiveFilters = [
    ...(inputValue
      ? [
          {
            key: "search",
            label: `"${inputValue}"`,
            onClear: () => setInputValue(""),
          },
        ]
      : []),
    ...(mobileSelectedTab !== "all"
      ? [
          {
            key: "status",
            label:
              TAB_CONFIG.find((t) => t.value === mobileSelectedTab)?.label ??
              "Status",
            onClear: () => setMobileSelectedTab("all"),
          },
        ]
      : []),
    ...(selectedCategory
      ? [
          {
            key: "category",
            label:
              categories.find((c) => c.id === selectedCategory)?.name ??
              "Category",
            onClear: () => setSelectedCategory(""),
          },
        ]
      : []),
    ...(sortBy !== "priority"
      ? [
          {
            key: "sort",
            label: `${SORT_FIELD_LABELS[sortBy]} ${sortOrder === "asc" ? "↑" : "↓"}`,
            onClear: () => {
              setSortBy("priority");
              setSortOrder("desc");
            },
          },
        ]
      : []),
    ...(hasMetaFilter
      ? [
          {
            key: "meta",
            label: metaSearch.trim()
              ? `Meta: ${metaSearch.trim()}`
              : `Meta: ${metaFilter.key.trim()}`,
            onClear: () => {
              setMetaFilter(EMPTY_META_FILTER);
              setMetaSearch("");
            },
          },
        ]
      : []),
  ];

  // ─── INITIAL full-page loading ─────────────────────────────────────────────

  if (productFetching && products.length === 0) {
    return (
      <>
        {/* Mobile loading */}
        <div className='md:hidden bg-muted min-h-screen'>
          <div className='bg-background border-b border-border px-4 py-3 flex items-center justify-between'>
            <div className='space-y-1'>
              <div className='h-5 w-24 bg-muted rounded animate-pulse' />
              <div className='h-3 w-16 bg-muted rounded animate-pulse' />
            </div>
            <div className='h-8 w-28 bg-muted rounded-xl animate-pulse' />
          </div>
          <div className='px-4 py-3'>
            <div className='h-10 bg-muted rounded-xl animate-pulse mb-3' />
            <div className='grid grid-cols-4 gap-px bg-muted rounded-xl overflow-hidden border border-border mb-3'>
              {[...Array(4)].map((_, i) => (
                <div key={i} className='bg-background px-2 py-2.5 text-center'>
                  <div className='h-5 bg-muted rounded mb-1 animate-pulse' />
                  <div className='h-2 bg-muted rounded animate-pulse' />
                </div>
              ))}
            </div>
          </div>
          <MobileLoadingSkeleton />
        </div>
        {/* Desktop loading */}
        <div className='hidden md:block space-y-3'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2.5'>
              <div className='w-8 h-8 rounded-lg bg-muted animate-pulse' />
              <div className='space-y-1'>
                <div className='h-4 w-24 bg-muted rounded animate-pulse' />
                <div className='h-3 w-16 bg-muted rounded animate-pulse' />
              </div>
            </div>
            <div className='h-8 w-28 bg-muted rounded-lg animate-pulse' />
          </div>
          <div className='grid grid-cols-4 gap-3'>
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className='rounded-xl border border-border bg-background p-4 animate-pulse'>
                <div className='h-3 w-20 bg-muted rounded mb-2' />
                <div className='h-7 w-16 bg-muted rounded mb-1' />
                <div className='h-2.5 w-24 bg-muted rounded' />
              </div>
            ))}
          </div>
          <div className='rounded-xl border border-border bg-background overflow-hidden'>
            <div className='p-3 border-b border-border bg-muted/50'>
              <div className='h-8 w-64 bg-muted rounded-lg animate-pulse' />
            </div>
            <div className='divide-y divide-border'>
              {[...Array(8)].map((_, i) => (
                <div key={i} className='flex items-center gap-4 px-4 py-3'>
                  <div className='w-9 h-9 rounded-lg bg-muted animate-pulse shrink-0' />
                  <div className='flex-1 space-y-1.5'>
                    <div className='h-3.5 w-40 bg-muted rounded animate-pulse' />
                    <div className='h-2.5 w-24 bg-muted rounded animate-pulse' />
                  </div>
                  <div className='h-3 w-16 bg-muted rounded animate-pulse' />
                  <div className='h-3 w-12 bg-muted rounded animate-pulse' />
                  <div className='h-3 w-10 bg-muted rounded animate-pulse' />
                </div>
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  // ─── Empty state ───────────────────────────────────────────────────────────

  if (
    !productFetching &&
    products.length === 0 &&
    !inputValue &&
    !selectedCategory
  ) {
    return (
      <>
        <div className='md:hidden'>
          <MobileEmptyState
            type='no-products'
            hasCreatePermission={hasRequiredPermission("product", "create")}
            onCreateProduct={() => navigate("/products/create")}
          />
        </div>
        <div className='hidden md:block'>
          {hasRequiredPermission("product", "create") ? (
            <EmptyView
              title='No products yet'
              description='Add your first product to start managing inventory.'
              buttonText='Add Product'
              handleButtonClick={() => navigate("/products/create")}
            />
          ) : (
            <EmptyView
              title='No products yet'
              description='Add your first product to start managing inventory.'
            />
          )}
        </div>
      </>
    );
  }

  // ─── Main render ───────────────────────────────────────────────────────────

  return (
    <>
      {/* ══════════════════════════════════════════════════════════════════════
          MOBILE VIEW (< sm)
      ═══════════════════════════════════════════════════════════════════════ */}
      <div className='md:hidden bg-muted min-h-screen flex flex-col'>
        {/* Sticky top bar */}
        <div className='sticky top-0 z-30 bg-background border-b border-border shadow-sm'>
          {/* Header row */}
          <div
            className={`flex items-center justify-between px-4 py-3 bg-gradient-to-r ${isInactiveView ? "from-orange-500 to-amber-500" : "from-white to-white"}`}>
            <div>
              <h1
                className={cn(
                  "text-lg font-bold  leading-tight",
                  isInactiveView && "text-white",
                )}>
                Products
              </h1>
              <p
                className={cn(
                  "text-[11px]",
                  isInactiveView ? "text-white" : "text-muted-foreground",
                )}>
                {totalProducts.toLocaleString()} total
              </p>
            </div>
            <div className='flex items-center gap-2'>
              {hasRequiredPermission("product", "create") && (
                <Button
                  onClick={() => navigate("/products/create")}
                  className='flex items-center gap-1.5 bg-background text-foreground text-xs font-semibold px-3 py-2 rounded-md'>
                  <PlusCircle className='w-3.5 h-3.5' /> New
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Stats strip */}
        {/* <div className='px-4 pt-3 pb-2'>
          <MobileStatStrip summary={summary} />
        </div> */}

        {/* Product grid */}
        <div className='flex-1 px-1 pt-1 pb-4'>
          {isTableLoading && products.length > 0 ? (
            <MobileLoadingSkeleton />
          ) : mobileFilteredProducts.length === 0 ? (
            inputValue || selectedCategory || hasMetaFilter ? (
              <MobileEmptyState
                type='no-results'
                searchQuery={inputValue}
                onClearFilters={() => {
                  setInputValue("");
                  setSelectedCategory("");
                  setMetaFilter(EMPTY_META_FILTER);
                  setMetaSearch("");
                }}
              />
            ) : (
              <MobileEmptyState
                type='no-products'
                hasCreatePermission={hasRequiredPermission("product", "create")}
                onCreateProduct={() => navigate("/products/create")}
              />
            )
          ) : (
            <div className='grid grid-cols-2 gap-2.5'>
              {mobileFilteredProducts.map((product: IProduct) => (
                <MobileProductCard
                  key={product.id}
                  id={product.id}
                  sku={product.sku}
                  slug={product.slug}
                  image={product.thumbnail}
                  title={product.name}
                  categoryName={product.categoryName ?? "Not Added"}
                  categoryNames={product.categoryNames}
                  active={product.active}
                  quantity={product.quantity}
                  unitPrice={product.unitPrice}
                  totalSold={product.totalSold ?? 0}
                  totalReturned={product.totalReturned ?? 0}
                  variations={
                    product.variantList?.length
                      ? product.variantList
                      : ["No Variant"]
                  }
                  variationList={product.variation}
                  meta={product.meta}
                  imageGroups={product.imageGroups}
                  updatedAt={
                    product.timestamps?.updatedAt || new Date().toISOString()
                  }
                  onEdit={handleEditProduct}
                  onDelete={deleteProductData}
                  onViewDetails={handleViewProductDetails}
                />
              ))}
            </div>
          )}
        </div>

        {/* Sticky bottom pagination */}
        {inputValue === "" && totalPages > 1 && (
          <div className='sticky bottom-0 z-20 border-t mb-20 border-border bg-background/95 backdrop-blur-sm safe-area-bottom'>
            <MobilePagination
              currentPageNum={currentPageNum}
              totalPages={totalPages}
              totalProducts={totalProducts}
              limit={limit}
              onPrev={() => handlePageChange(-1)}
              onNext={() => handlePageChange(1)}
              onLimitChange={setLimit}
            />
          </div>
        )}

        {/* Mobile bottom navigation */}
        <MobileProductBottomNav
          onSearchClick={() => setShowKeyboardSearch(true)}
          onStatusClick={() => setShowStatusDrawer(true)}
          onCategoryClick={() => setShowCategoryDrawer(true)}
          onSortClick={() => setShowSortSheet(true)}
          onMetaClick={() => setShowMetaSheet(true)}
          hasActiveStatus={mobileSelectedTab !== "all"}
          hasActiveCategory={!!selectedCategory}
          hasActiveSort={sortBy !== "priority"}
          hasActiveMeta={hasMetaFilter}
          isInactiveView={isInactiveView}
          activeFilters={mobileActiveFilters}
        />
      </div>

      {/* Mobile product search */}
      <MobileProductSearch
        open={showKeyboardSearch}
        searchValue={inputValue}
        onSearchChange={setInputValue}
        onClose={() => setShowKeyboardSearch(false)}
        resultCount={mobileFilteredProducts.length}
        isSearching={inputValue !== searchQuery}
      />

      {/* Mobile sort sheet */}
      <MobileProductSortSheet
        open={showSortSheet}
        onOpenChange={setShowSortSheet}
        onSort={handleMobileSort}
        initialField={sortBy}
        initialOrder={sortOrder}
      />

      {/* Mobile meta search/filter sheet */}
      <MobileMetaFilterSheet
        open={showMetaSheet}
        onOpenChange={setShowMetaSheet}
        metaFilter={metaFilter}
        onMetaFilterChange={setMetaFilter}
        metaSearch={metaSearch}
        onMetaSearchChange={setMetaSearch}
        isInactiveView={isInactiveView}
      />

      {/* Mobile status drawer */}
      <MobileStatusDrawer
        open={showStatusDrawer}
        onOpenChange={setShowStatusDrawer}
        onSelect={(t) => setMobileSelectedTab(t as TabKey)}
        options={TAB_CONFIG.map(({ value, label, badgeClass }) => ({
          value,
          label,
          badgeClass,
        }))}
        counts={tabCounts}
        selectedTab={mobileSelectedTab}
        isInactiveView={isInactiveView}
      />

      {/* Mobile category drawer */}
      <MobileCategoryDrawer
        open={showCategoryDrawer}
        onOpenChange={setShowCategoryDrawer}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelect={(id) => setSelectedCategory(id)}
      />

      {/* ══════════════════════════════════════════════════════════════════════
          DESKTOP VIEW (≥ sm)
      ═══════════════════════════════════════════════════════════════════════ */}
      <div
        className={cn(
          "hidden md:block space-y-3 mt-2",
          viewType === "tree" ? "mx-6" : "container",
        )}>
        {/* Page header */}
        <div className='flex items-center justify-between '>
          <div className='flex items-center gap-2.5'>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${isInactiveView ? "bg-orange-500" : "bg-indigo-600"}`}>
              <ShoppingBag className='h-4 w-4 text-white' />
            </div>
            <div>
              <h1 className='text-lg font-semibold text-foreground leading-tight'>
                Products
              </h1>
              <p className='text-xs text-muted-foreground'>
                {totalProducts > 0
                  ? `${totalProducts.toLocaleString()} total`
                  : "No products yet"}
              </p>
            </div>
          </div>
          <div className='flex items-center gap-2'>
            {hasSummaryPermission && renderCategoryBreakdown()}
            {hasRequiredPermission("product", "create") && (
              <Button
                size='sm'
                onClick={() => navigate("/products/create")}
                className={`h-8 text-xs gap-1.5 text-white rounded-lg px-3 ${isInactiveView ? "bg-orange-500 hover:bg-orange-600" : "bg-indigo-600 hover:bg-indigo-700"}`}>
                <PlusCircle className='h-3.5 w-3.5' /> New Product
              </Button>
            )}
          </div>
        </div>

        {/* Stats row */}
        {hasSummaryPermission && (
          <div className='grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3'>
            {statCards.map((card, i) => (
              <StatCard key={i} {...card} />
            ))}
          </div>
        )}

        {/* Main panel */}
        <div className='rounded-xl border border-border bg-background overflow-hidden shadow-sm'>
          {/* Command bar */}
          <div className='flex items-center gap-2 px-4 py-2.5 border-b border-border bg-muted/50'>
            <div className='relative flex-1 max-w-sm'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none' />
              <Input
                type='text'
                placeholder='Search by name, SKU, category…'
                className={`pl-9 h-8 text-sm bg-background border-border rounded-lg placeholder:text-muted-foreground focus-visible:ring-1 ${isInactiveView ? "focus-visible:ring-orange-500" : "focus-visible:ring-indigo-500"}`}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
              {inputValue && (
                <button
                  onClick={() => setInputValue("")}
                  className='absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground/70 hover:text-muted-foreground'>
                  <X className='h-3.5 w-3.5' />
                </button>
              )}
            </div>
            <CategoryFilterDropdown
              categories={categories}
              setSelectedCategory={setSelectedCategory}
              selectedCategory={selectedCategory}
            />
            {/* Admin meta-data filter (key/value/range + free text) */}
            <MetaFilterPopover
              metaFilter={metaFilter}
              onMetaFilterChange={setMetaFilter}
              metaSearch={metaSearch}
              onMetaSearchChange={setMetaSearch}
              hasActiveMetaFilter={hasMetaFilter}
              inactiveView={isInactiveView}
            />
            {/* Sort controls */}
            <Select
              value={sortBy}
              onValueChange={(val) => setSortBy(val as SortField)}>
              <SelectTrigger className='h-8 w-36 text-xs font-medium text-foreground hover:bg-muted hover:border-border '>
                <ArrowUpDown className='h-3 w-3 mr-1.5' />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(SORT_FIELD_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value} className='text-xs'>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant='ghost'
              size='sm'
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className='h-8 w-8 px-0 text-sm font-medium text-foreground hover:bg-muted hover:border-border '
              title={
                sortOrder === "asc"
                  ? "Ascending — click for descending"
                  : "Descending — click for ascending"
              }>
              {sortOrder === "asc" ? (
                <ArrowUp className='h-3.5 w-3.5' />
              ) : (
                <ArrowDown className='h-3.5 w-3.5' />
              )}
            </Button>
            {(inputValue || selectedCategory || hasMetaFilter) && (
              <Button
                variant='ghost'
                size='sm'
                onClick={() => {
                  setInputValue("");
                  setSelectedCategory("");
                  setMetaFilter(EMPTY_META_FILTER);
                  setMetaSearch("");
                }}
                className='h-8 text-xs text-red-500 hover:text-red-600 hover:bg-red-50 px-2.5'>
                Clear
              </Button>
            )}
            <div className='ml-auto flex items-center gap-1.5'>
              <div className='flex items-center rounded-lg border border-border bg-background p-0.5'>
                {(["list", "tree", "grid"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setViewType(type)}
                    className={`w-7 h-7 flex items-center justify-center rounded-md transition-colors ${viewType === type ? "bg-zinc-900 text-white" : "text-muted-foreground/70 hover:text-muted-foreground"}`}>
                    {type === "list" ? (
                      <List className='h-3.5 w-3.5' />
                    ) : type === "grid" ? (
                      <Grid2X2 className='h-3.5 w-3.5' />
                    ) : (
                      <FolderTree className='h-3.5 w-3.5' />
                    )}
                  </button>
                ))}
              </div>
              <button
                onClick={getProductSummaryDetails}
                className='w-8 h-8 flex items-center justify-center rounded-lg border border-border bg-background text-muted-foreground/70 hover:text-muted-foreground hover:bg-muted transition-colors'
                title='Refresh'>
                <RefreshCw className='h-3.5 w-3.5' />
              </button>
            </div>
          </div>

          {/* Tab strip */}
          <div className='flex items-center gap-0 px-4 border-b border-border overflow-x-auto scrollbar-hide'>
            {TAB_CONFIG.map(({ value, label, badgeClass }) => (
              <button
                key={value}
                onClick={() => setSelectedTab(value)}
                className={`relative flex items-center gap-2 h-10 px-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  selectedTab === value
                    ? isInactiveView
                      ? "border-orange-500 text-orange-600"
                      : "border-indigo-600 text-indigo-600"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}>
                {label}
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center ${badgeClass}`}>
                  {tabCounts[value]}
                </span>
              </button>
            ))}
          </div>

          {/* Inactive mode banner */}
          {isInactiveView && (
            <div className='flex items-center gap-2 px-4 py-2 bg-orange-50 border-b border-orange-100'>
              <Info className='h-3.5 w-3.5 text-orange-500 shrink-0' />
              <span className='text-xs font-medium text-orange-700'>
                You're viewing inactive products only
              </span>
            </div>
          )}

          {/* Table area — relative so the overlay can position against it */}
          <div className='relative'>
            {/* Overlay for table-only loading (pagination / filter) */}
            {isTableLoading && <TableLoadingOverlay />}

            {["list", "tree"].includes(viewType) ? (
              filteredProducts.length === 0 ? (
                <div className='flex flex-col items-center justify-center py-16 text-center px-4'>
                  <div className='w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4'>
                    <Package className='h-7 w-7 text-muted-foreground' />
                  </div>
                  <h3 className='text-base font-semibold text-foreground mb-1'>
                    {TAB_CONFIG.find((t) => t.value === selectedTab)
                      ?.emptyTitle ?? "No products"}
                  </h3>
                  <p className='text-sm text-muted-foreground mb-5 max-w-xs'>
                    {inputValue
                      ? `No products match "${inputValue}"`
                      : TAB_CONFIG.find((t) => t.value === selectedTab)
                          ?.emptyDescription}
                  </p>
                  {selectedTab === "all" &&
                    hasRequiredPermission("product", "create") &&
                    !inputValue && (
                      <Button
                        onClick={() => navigate("/products/create")}
                        size='sm'
                        className='bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg h-9 px-4 text-sm'>
                        <PlusCircle className='h-4 w-4 mr-1.5' /> Add Product
                      </Button>
                    )}
                </div>
              ) : (
                <div className='max-h-[560px] overflow-y-auto'>
                  <Table divClass='relative'>
                    <TableHeader className='sticky top-0 z-10'>
                      <TableRow className='bg-muted/60 border-b border-border hover:bg-muted'>
                        <TableHead className='w-8 bg-muted py-2.5' />
                        <TableHead className='w-12 bg-muted text-muted-foreground py-2.5'>
                          <Image className='h-3.5 w-3.5' />
                        </TableHead>
                        {TABLE_HEADERS.map((h) => (
                          <TableHead
                            key={h}
                            className='bg-muted text-muted-foreground text-xs font-semibold uppercase tracking-wide py-2.5'>
                            {h}
                          </TableHead>
                        ))}
                        <TableHead className='w-10 bg-muted text-muted-foreground py-2.5'>
                          <MoreHorizontal className='h-3.5 w-3.5' />
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredProducts.map((product: IProduct) => (
                        <SingleItem
                          key={product?.id}
                          id={product?.id}
                          sku={product?.sku}
                          slug={product?.slug}
                          image={product?.thumbnail}
                          title={product?.name}
                          categoryName={product?.categoryName ?? "Not Added"}
                          active={product?.active}
                          quantity={product?.quantity}
                          unitPrice={product?.unitPrice}
                          totalSold={product?.totalSold ?? 0}
                          totalReturned={product?.totalReturned ?? 0}
                          variations={
                            (product?.variantList?.length
                              ? product.variantList
                              : ["No Variant"]) as string[]
                          }
                          variationList={product?.variation}
                          meta={product?.meta}
                          hasVariation={product?.hasVariation}
                          imageGroups={product?.imageGroups}
                          handleUpdateProduct={handleEditProduct}
                          deleteExistingProduct={deleteProductData}
                          updatedAt={product?.timestamps?.updatedAt}
                          refreshProductList={refreshList}
                          handleViewProductDetails={handleViewProductDetails}
                          variationDisplayMode={viewType}
                        />
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )
            ) : (
              <div className='max-h-[560px] overflow-y-auto p-4'>
                {filteredProducts.length === 0 ? (
                  <div className='flex flex-col items-center justify-center py-12 text-center'>
                    <Package className='h-10 w-10 text-muted-foreground mb-3' />
                    <p className='text-sm font-medium text-muted-foreground'>
                      No products in this view
                    </p>
                  </div>
                ) : (
                  <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'>
                    {filteredProducts.map((product: IProduct) => (
                      <SingleProductCardItem
                        key={product?.id}
                        id={product?.id}
                        sku={product?.sku}
                        image={product?.thumbnail}
                        title={product?.name}
                        categoryName={product?.categoryName ?? "Not Added"}
                        active={product?.active}
                        quantity={product?.quantity}
                        unitPrice={product?.unitPrice}
                        totalSold={product?.totalSold ?? 0}
                        totalReturned={product?.totalReturned ?? 0}
                        variations={
                          product?.variantList?.length
                            ? product.variantList
                            : ["No Variant"]
                        }
                        variationList={product?.variation}
                        imageGroups={product?.imageGroups}
                        handleUpdateProduct={handleEditProduct}
                        deleteExistingProduct={deleteProductData}
                        updatedAt={product?.timestamps?.updatedAt}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Pagination footer */}
          {inputValue === "" && (
            <div className='border-t border-border px-4 py-2.5 flex items-center justify-between bg-muted/50'>
              <p className='text-xs text-muted-foreground'>
                Showing{" "}
                <span className='font-semibold text-foreground'>
                  {Math.max(1, (currentPageNum - 1) * limit + 1)}–
                  {Math.min(currentPageNum * limit, totalProducts)}
                </span>{" "}
                of{" "}
                <span className='font-semibold text-foreground'>
                  {totalProducts}
                </span>{" "}
                products
              </p>
              <div className='flex items-center gap-1.5'>
                <PaginationSelect className='h-7 w-[70px] text-xs border-border' />
                <div className='flex items-center gap-1'>
                  <Button
                    disabled={currentPageNum < 2 || isTableLoading}
                    variant='outline'
                    size='sm'
                    onClick={() => handlePageChange(-1)}
                    className='h-7 w-7 p-0 rounded-md'>
                    <ChevronLeft className='h-3.5 w-3.5' />
                  </Button>
                  <span className='text-xs text-muted-foreground font-medium px-2 min-w-[60px] text-center'>
                    {currentPageNum} / {totalPages}
                  </span>
                  <Button
                    disabled={currentPageNum >= totalPages || isTableLoading}
                    variant='outline'
                    size='sm'
                    onClick={() => handlePageChange(1)}
                    className='h-7 w-7 p-0 rounded-md'>
                    <ChevronRight className='h-3.5 w-3.5' />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ProductList;
