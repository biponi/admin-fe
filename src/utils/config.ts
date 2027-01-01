const baseURL = `/api/v1`;

const config = {
  refreshToken: () => `/api/refresh-token`,
  dashboard: {
    getDashboardAnalysis: () => `${baseURL}/dashboard/analysis`,
    getDashboardAdvanceAnalysis: () =>
      `${baseURL}/dashboard/advanced-analytics`,
    generateAnalysisReport: () => `${baseURL}/dashboard/csv-report`,
    getDashboardAnalysisData: () => `${baseURL}/dashboard/analysis_v2`,
  },
  user: {
    signup: () => `${baseURL}/user/signup`,
    login: () => `${baseURL}/user/login`,
    allUsers: () => `${baseURL}/user/all`,
    getUserById: (userId: number) => `${baseURL}/user/by/${userId}`,
    getUserProfile: () => `${baseURL}/user/member/profile`,
    updateUserData: () => `${baseURL}/user/member/update`,
    updatePasssword: () => `${baseURL}/user/member/change-password`,
    updateMemberData: (memberId: string) =>
      `${baseURL}/user/member/${memberId}/admin-change-user-data`,
    deleteMember: (memberId: string) =>
      `${baseURL}/user/member/delete/${memberId}`,
  },
  product: {
    createProduct: () => `${baseURL}/product/create`,
    updateProduct: () => `${baseURL}/product/update`,
    editProduct: () => `${baseURL}/product/edit`,
    searchProduct: () => `${baseURL}/product/search`,
    searchActiveProduct: () => `${baseURL}/product/active-search`,
    multiProducts: () => `${baseURL}/product/multi`,
    deleteProduct: (id: string) => `${baseURL}/product/delete/${id}`,
    getProductByManufecturer: (manuId: number) =>
      `${baseURL}/product/manufecture/${manuId}`,
    getProductList: () => `${baseURL}/product/all`,
    getProductData: (id: string) => `${baseURL}/product/single/${id}`,
    getProductSummary: () => `${baseURL}/product/summary`,
    searchProductV2: () => `${baseURL}/product/searchv2`,

    // Color library (one color per name, shared by all products)
    colors: () => `${baseURL}/product/colors`,
    colorPreview: () => `${baseURL}/product/colors/preview`,

    // Product Stock Adjustment Endpoints
    adjustStock: () => `${baseURL}/product/adjust`,
    getAdjustments: (productId?: string) =>
      productId
        ? `${baseURL}/product/adjustments/${productId}`
        : `${baseURL}/product/adjustments`,

    // Product Quantity Timeline Endpoints
    getStockTimeline: (productId: string) =>
      `${baseURL}/product/stock-timeline/${productId}`,
    getStockTimelineEvent: (productId: string, eventId: string) =>
      `${baseURL}/product/stock-timeline/${productId}/event/${eventId}`,

    // Multi-category endpoints
    addCategory: () => `${baseURL}/product/add-category`,
    removeCategory: () => `${baseURL}/product/remove-category`,
    getAdjustmentStats: () => `${baseURL}/product/adjustment-stats`,

    // Product Analytics Endpoints
    getProductOrderHistory: (id: string) =>
      `${baseURL}/product/analytics/order-history/${id}`,
    getProductPurchaseHistory: (id: string) =>
      `${baseURL}/product/analytics/purchase-history/${id}`,
    getProductAdjustmentHistory: (id: string) =>
      `${baseURL}/product/analytics/adjustment-history/${id}`,
    bulkCustomerAction: () =>
      `${baseURL}/product/analytics/bulk-customer-action`,

    // Product Report Endpoints
    getProductReport: () => `${baseURL}/product/report`,

    // AI SEO generation (advisory; apply via editProduct)
    aiSeoSuggest: () => `${baseURL}/product/ai-seo/suggest`,
    aiSeoGenerate: (id: string) => `${baseURL}/product/ai-seo/generate/${id}`,
  },
  order: {
    createOrder: () => `${baseURL}/order/prior/create`,
    getOrderAnalytics: () => `${baseURL}/order/prior/analytics`,
    getOrders: () => `${baseURL}/order/prior/all`,
    getOrderDetails: (id: string) => `${baseURL}/order/prior/details/${id}`,
    getOrderProducts: (id: string) => `${baseURL}/order/prior/${id}/products`,
    editOrder: () => `${baseURL}/order/prior/edit`,
    updateOrderStatus: () => `${baseURL}/order/prior/updateStatus`,
    orderBulkAction: () => `${baseURL}/order/prior/bulk-update`,
    deleteOrder: (id: string) => `${baseURL}/order/prior/delete/${id}`,
    searchOrder: () => `${baseURL}/order/prior/search`,
    returnProducts: () => `${baseURL}/order/prior/return-product`,
    getMultiOrderByIds: () => `${baseURL}/order/prior/by/ids`,

    // New modify order API endpoint (Production-ready)
    modifyOrder: (orderId: string) =>
      `${baseURL}/order/prior/modify/${orderId}`,

    // Validate modification before applying (dry-run)
    validateModification: (orderId: string) =>
      `${baseURL}/order/prior/validate-modification/${orderId}`,

    // Get modification history for an order
    getModificationHistory: (orderId: string) =>
      `${baseURL}/order/prior/modifications/${orderId}/history`,
    // Order Audit Trail Endpoints
    getOrderAudit: (orderId: string) =>
      `${baseURL}/order/prior/${orderId}/audit`,
    getAllAudits: () => `${baseURL}/order/audit`,
    getUserAudits: (userId: string) => `${baseURL}/order/audit/user/${userId}`,
    getAuditStats: () => `${baseURL}/order/audit/stats`,

    // Order Confirmation Panel Endpoints
    getProcessingOrders: () => `${baseURL}/order/prior/processing`,
    confirmOrder: (orderId: string) =>
      `${baseURL}/order/prior/${orderId}/confirm`,
    cancelOrder: (orderId: string) =>
      `${baseURL}/order/prior/${orderId}/cancel`,
    getProcessingOrderCount: () => `${baseURL}/order/prior/processing/count`,
    getCustomerAddress: () => `${baseURL}/order/customer-addresses`,
    getCustomerSummary: () => `${baseURL}/order/customer-summary`,

    // Return Orders Endpoints
    getReturnOrders: () => `${baseURL}/order/prior/return-orders`,
    searchReturnOrders: () => `${baseURL}/order/prior/return-orders/search`,
    getReturnOrderStats: () => `${baseURL}/order/prior/return-orders/stats`,
  },
  transaction: {
    create: () => `${baseURL}/transection/create`,
    getTransectionByOrder: (orderId: number) =>
      `${baseURL}/transection/order/${orderId}/transactions`,
    search: () => `${baseURL}/transection/list`,
    update: (transectionId: number) =>
      `${baseURL}/transection/${transectionId}/edit`,
    getTransectionById: (transectionId: number) =>
      `${baseURL}/transection/${transectionId}`,
    delete: (transectionId: number) =>
      `${baseURL}/transection/${transectionId}/delete`,
  },
  manufecturer: {
    manufecturerList: () => `${baseURL}/manufecturer/all`,
    manufecturerAdd: () => `${baseURL}/manufecturer/add`,
    manufecturerCreateAccess: () => `${baseURL}/manufecturer/add/access`,
    getManufecturerById: (manuId: number) =>
      `${baseURL}/manufecturer/${manuId}`,
  },
  category: {
    // Get all categories (flat list with hierarchy info)
    getAllCategory: () => `${baseURL}/category/all`,

    // Get categories in tree structure
    getCategoryTree: () => `${baseURL}/category/tree`,

    // Get single category by ID or slug
    getCategoryByIdOrSlug: (identifier: string) =>
      `${baseURL}/category/${identifier}`,

    // Create new category
    addCategory: () => `${baseURL}/category/add`,

    // Update existing category
    editCategory: (id: string) => `${baseURL}/category/update/${id}`,

    // Move category to new parent
    moveCategory: (id: string) => `${baseURL}/category/move/${id}`,

    // Delete category (supports ?force=true query param)
    deleteCategory: (id: string) => `${baseURL}/category/delete/${id}`,

    // AI SEO generation (advisory; apply via editCategory)
    aiSeoSuggest: () => `${baseURL}/category/ai-seo/suggest`,
    aiSeoGenerate: (id: string) => `${baseURL}/category/ai-seo/generate/${id}`,
  },
  campaign: {
    createCampaign: () => `${baseURL}/campaign/create`,
    getAllCampaign: () => `${baseURL}/campaign`,
    editCampaign: (id: string) => `${baseURL}/campaign/update/${id}`,
    getCampaignById: (id: string) => `${baseURL}/campaign/by/${id}`,
    deleteCampaign: (id: string) => `${baseURL}/campaign/remove/${id}`,
  },
  purchaseOrder: {
    purchaseList: () => `${baseURL}/purchase-order/all`,
    updatePurchaseOrderById: (id: string) =>
      `${baseURL}/purchase-order/update/${id}`,
    getPuirchaseOrderById: (id: string) => `${baseURL}/purchase-order/${id}`,
    purchaseSearch: () => `${baseURL}/purchase-order/search`,
    createPurchaseOrder: () => `${baseURL}/purchase-order/create`,
    deletePurchaseOrder: (id: string) =>
      `${baseURL}/purchase-order/delete/${id}`,
    restorePurchaseOrder: (id: string) =>
      `${baseURL}/purchase-order/restore/${id}`,
  },
  reserve: {
    getReserveStores: () => `${baseURL}/store-reserve/stores`,
    createReserve: () => `${baseURL}/store-reserve/create`,
    getReserveStore: (id: string) => `${baseURL}/store-reserve/store/${id}`,
    addRecord: () => `${baseURL}/store-reserve/store/record/add`,
    editStoreRecord: () => `${baseURL}/store-reserve/store/record/edit`,
    deleteStoreRecord: () => `${baseURL}/store-reserve/store/record/delete`,
    deleteReserve: (id: number) => `${baseURL}/store-reserve/store/${id}`,
  },
  role: {
    // Basic CRUD operations
    fetchRoles: () => `${baseURL}/role`,
    fetchRoleById: (id: string) => `${baseURL}/role/${id}`,
    createRole: () => `${baseURL}/role`,
    updateRole: (id: string) => `${baseURL}/role/${id}`,
    deleteRole: (id: string) => `${baseURL}/role/${id}`,

    // Additional endpoints
    permanentDeleteRole: (id: string) => `${baseURL}/role/${id}/permanent`,
    getRolePermissions: (id: string) => `${baseURL}/role/${id}/permissions`,
    updateRolePermissions: (id: string) => `${baseURL}/role/${id}/permissions`,
  },
  otp: {
    sendOTP: () => `${baseURL}/otp/send`,
    verifyOTP: () => `${baseURL}/otp/verify`,
    resendOTP: () => `${baseURL}/otp/resend`,
  },
  report: {
    salesOverview: () => `${baseURL}/report/sales-overview`,
    salesTrend: () => `${baseURL}/report/sales-trend`,
    customerInsights: () => `${baseURL}/report/customer-insights`,
    productPerformance: () => `${baseURL}/report/product-performance`,
    export: () => `${baseURL}/report/export`,
  },
  courier: {
    createOrder: () => `${baseURL}/courier/create`,
    bulkCreate: () => `${baseURL}/courier/bulk-create`,
    status: (identifier: string) => `${baseURL}/courier/status/${identifier}`,
    dashboard: () => `${baseURL}/courier/dashboard`,
    orders: () => `${baseURL}/courier/orders`,
    balance: () => `${baseURL}/courier/balance`,
    invoice: (consignmentId: string) =>
      `${baseURL}/courier/invoice/${consignmentId}`,
    report: () => `${baseURL}/courier/report`,
    deliveryHistory: (orderNumber: string | number) =>
      `${baseURL}/courier/delivery-history/${orderNumber}`,
  },
  admin: {
    // Admin Audit Dashboard Endpoints
    auditDashboard: () => `${baseURL}/admin/audit/dashboard`,
    userPerformanceOverview: () => `${baseURL}/admin/audit/users`,
    userPerformanceDetail: (userId: string) =>
      `${baseURL}/admin/audit/users/${userId}`,
    topPerformers: () => `${baseURL}/admin/audit/top-performers`,
    stockAdjustments: () => `${baseURL}/admin/audit/stock-adjustments`,
    orderModifications: () => `${baseURL}/admin/audit/order-modifications`,
    // User Activity Log (footprint) Endpoints
    activityFeed: () => `${baseURL}/admin/audit/activity`,
    activityStats: () => `${baseURL}/admin/audit/activity/stats`,
    activityEntry: (id: string) => `${baseURL}/admin/audit/activity/${id}`,
    activityUserTimeline: (userId: string) =>
      `${baseURL}/admin/audit/activity/user/${userId}`,
    activityExport: () => `${baseURL}/admin/audit/activity/export`,
  },
  package: {
    // Package & Shipping Workflow Endpoints
    create: () => `${baseURL}/package/request`,
    downloadSlip: (orderNumber: number) =>
      `${baseURL}/package/slip/${orderNumber}`,
    markPacked: () => `${baseURL}/package/mark-packed`,
    updateStatus: (orderNumber: number) =>
      `${baseURL}/package/${orderNumber}/status`,
    requestShipping: () => `${baseURL}/package/request-shipping`,
    bulkShippingRequest: () => `${baseURL}/package/bulk-shipping-request`,
    getPackage: (orderNumber: number) => `${baseURL}/package/${orderNumber}`,
    getByStatus: (status: string) => `${baseURL}/package/status/${status}`,
    cancel: (orderNumber: number) => `${baseURL}/package/${orderNumber}/cancel`,
    getActivities: (orderNumber: number) =>
      `${baseURL}/package/${orderNumber}/activities`,
    getBarcode: (orderNumber: number) =>
      `${baseURL}/package/barcode/${orderNumber}`,
    validateBarcodes: () => `${baseURL}/package/validate-barcodes`,
    getDashboard: () => `${baseURL}/package/dashboard`,
  },
  coupon: {
    // Global Coupon Endpoints
    createGlobal: () => `${baseURL}/coupons/global`,
    getAllGlobal: () => `${baseURL}/coupons/global`,
    getGlobalByCode: (code: string) => `${baseURL}/coupons/global/${code}`,
    updateGlobal: (code: string) => `${baseURL}/coupons/global/${code}`,
    disableGlobal: (code: string) =>
      `${baseURL}/coupons/global/${code}/disable`,
    deleteGlobal: (code: string) => `${baseURL}/coupons/global/${code}`,
    getGlobalStats: () => `${baseURL}/coupons/global/stats`,

    // Customer-Specific Coupon Endpoints
    assignToCustomer: () => `${baseURL}/coupons/customer/assign`,
    bulkAssign: () => `${baseURL}/coupons/customer/bulk-assign`,
    getCustomerCoupons: (phone: string) =>
      `${baseURL}/coupons/customer/${phone}`,
    getCustomerHistory: (phone: string) =>
      `${baseURL}/coupons/customer/${phone}/history`,
    getCustomerCouponById: (id: string) =>
      `${baseURL}/coupons/customer/details/${id}`,
    updateCustomerCoupon: (id: string) => `${baseURL}/coupons/customer/${id}`,
    disableCustomerCoupon: (id: string) =>
      `${baseURL}/coupons/customer/${id}/disable`,
    deleteCustomerCoupon: (id: string) => `${baseURL}/coupons/customer/${id}`,

    // Analytics Endpoints
    getSegmentSummary: () => `${baseURL}/coupons/analytics/segments`,
    getUsageHistory: () => `${baseURL}/coupons/analytics/usage`,
  },
  commission: {
    getAll: () => `${baseURL}/commission`,
    getSummary: () => `${baseURL}/commission/summary`,
    getUserCommissions: (userId: string) =>
      `${baseURL}/commission/user/${userId}`,
    getPersonalCommissions: () => `${baseURL}/commission/personal`,
    getById: (id: string) => `${baseURL}/commission/${id}`,
    updateStatus: (id: string) => `${baseURL}/commission/${id}/status`,
    // Order-wise commission endpoints
    getOrderCommissions: () => `${baseURL}/commission/orders`,
    getOrderCommissionDetails: (orderId: string) =>
      `${baseURL}/commission/order/${orderId}`,
    getOrderCommissionCount: (orderId: string) =>
      `${baseURL}/commission/order/${orderId}/count`,
    bulkStatusUpdate: () => `${baseURL}/commission/bulk-status`,
    bulkStatusUpdateDirect: () => `${baseURL}/commission/bulk-status-direct`,
    bulkStatusUpdateByOrders: () =>
      `${baseURL}/commission/bulk-status-by-orders`,
    bulkStatusUpdateByOrdersDirect: () =>
      `${baseURL}/commission/bulk-status-by-orders-direct`,
    getBulkOperationStatus: (jobId: string) =>
      `${baseURL}/commission/bulk-operation/${jobId}`,
    // User-wise commission endpoints
    getUserCommissionsList: () => `${baseURL}/commission/users/summary`,
    getUserCommissionHistory: (userId: string) =>
      `${baseURL}/commission/user/${userId}/history`,
    getUserCommissionCount: (userId: string) =>
      `${baseURL}/commission/user/${userId}/count`,
    getTopPerformers: () => `${baseURL}/commission/users/top-performers`,
    getUserWiseSummaryStats: () => `${baseURL}/commission/users/summary-stats`,
    // Commission export endpoints
    getExportReport: () => `${baseURL}/commission/export`,
    // Table endpoints (filter facets + filter-based bulk update)
    getFacets: () => `${baseURL}/commission/facets`,
    bulkStatusUpdateByFilter: () =>
      `${baseURL}/commission/bulk-status-by-filter`,
  },
  blog: {
    getAllPosts: () => `${baseURL}/blog/all`,
    getPostById: (id: string) => `${baseURL}/blog/all/${id}`,
    createPost: () => `${baseURL}/blog/add`,
    updatePost: (id: string) => `${baseURL}/blog/update/${id}`,
    deletePost: (id: string) => `${baseURL}/blog/delete/${id}`,
    publishPost: (id: string) => `${baseURL}/blog/publish/${id}`,
    archivePost: (id: string) => `${baseURL}/blog/archive/${id}`,
    getSeoData: (slug: string) => `${baseURL}/blog/seo-data/${slug}`,
    keywordSuggest: () => `${baseURL}/blog/keyword-suggest`,

    // Blog Categories
    getAllCategories: () => `${baseURL}/blog-category/all`,
    getCategoryByIdOrSlug: (identifier: string) =>
      `${baseURL}/blog-category/${identifier}`,
    createCategory: () => `${baseURL}/blog-category/add`,
    updateCategory: (id: string) => `${baseURL}/blog-category/update/${id}`,
    deleteCategory: (id: string) => `${baseURL}/blog-category/delete/${id}`,
  },
  operationRequest: {
    // Product deletion request endpoints
    createProductDelete: (productId: string) =>
      `${baseURL}/operation-request/product-delete/${productId}`,
    // Get all requests (admin sees all, users see own)
    getRequests: () => `${baseURL}/operation-request/requests`,
    // Get single request by ID
    getRequest: (id: string) => `${baseURL}/operation-request/request/${id}`,
    // Approve request (admin only)
    approve: (id: string) => `${baseURL}/operation-request/${id}/approve`,
    // Reject request (admin only)
    reject: (id: string) => `${baseURL}/operation-request/${id}/reject`,
    // Cancel request (requester only)
    cancel: (id: string) => `${baseURL}/operation-request/${id}/cancel`,
    // Get current user's requests
    myRequests: () => `${baseURL}/operation-request/my-requests`,
    // Get statistics (admin only)
    statistics: () => `${baseURL}/operation-request/statistics`,
  },
};

export default config;
