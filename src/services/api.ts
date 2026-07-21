/**
 * API 服务模块
 * 封装所有与后端的接口调用
 */

import { get, post, put, del } from '../utils/request';
import { BASE_URL } from '../config/env';
const AUTH_REQUEST_TIMEOUT = 30000;

// ============ 认证模块 ============

/**
 * 用户登录（租户模式）
 */
export function login(username: string, password: string, tenantId: number) {
  return post<{
    token: string;
    user: {
      id: number;
      username: string;
      realName: string;
      phone: string;
    };
    tenantId: number;
  }>('/api/auth/login', { username, password, tenantId }, { timeout: AUTH_REQUEST_TIMEOUT });
}

/**
 * 手机号登录
 */
export function loginByPhone(phone: string, password: string) {
  return post<{
    token: string;
    user: {
      id: number;
      username: string;
      realName: string;
      phone: string;
    };
    tenantId: number;
  }>('/api/auth/login', { phone, password }, { timeout: AUTH_REQUEST_TIMEOUT });
}

/**
 * 获取公司列表（供登录页选择）
 */
export function getTenants(keyword?: string) {
  return get<Array<{
    id: number;
    tenantName: string;
    tenantCode: string;
    status: number;
  }>>('/api/auth/tenants', keyword ? { keyword } : {}, { timeout: AUTH_REQUEST_TIMEOUT });
}

/**
 * 获取当前用户信息
 */
export function getCurrentUser() {
  return get<{
    id: number;
    username: string;
    realName: string;
    tenantId: number;
  }>('/api/auth/userinfo');
}

/**
 * 获取当前用户的权限列表（按钮级权限）
 */
export function getCurrentUserPermissions() {
  return get<{
    permissions: string[];
    roles: string[];
  }>('/api/system/user/current/permissions');
}

// ============ 仓库模块 ============

/**
 * 获取所有仓库（下拉用）
 */
export function getAllWarehouses() {
  return get<Array<{
    id: number;
    warehouseName: string;
    warehouseType: string;
    address: string;
    contactName: string;
    contactPhone: string;
    status: number;
  }>>('/api/warehouse/all');
}

// ============ 商品模块 ============

/**
 * 分页查询商品
 */
export function getProductList(params: {
  page?: number;
  pageSize?: number;
  keyword?: string;
  status?: 0 | 1;
}) {
  const data: any = {};
  if (params.page !== undefined) data.page = params.page;
  if (params.pageSize !== undefined) data.pageSize = params.pageSize;
  if (params.keyword) data.keyword = params.keyword;
  if (params.status !== undefined) data.status = params.status;
  return get<{
    records: Array<{
      id: number;
      productCode: string;
      productName: string;
      categoryId: number;
      categoryName: string;
      brand: string;
      unit: string;
      status: number;
      imageUrl: string;
    }>;
    total: number;
    page: number;
    pageSize: number;
  }>('/api/product/list', data);
}

/**
 * 新增商品
 */
export function createProduct(data: {
  productCode: string;
  productName: string;
  categoryId?: number;
  brand?: string;
  unit?: string;
  spec?: string;
  status?: number;
}) {
  return post('/api/product', data);
}

/**
 * 获取商品详情
 */
export function getProductById(id: number) {
  return get<{
    id: number;
    productCode: string;
    productName: string;
    categoryId: number;
    categoryName: string;
    brand: string;
    spec: string;
    unit: string;
    status: number;
    remark: string;
    imageUrl: string;
  }>(`/api/product/${id}`);
}

/**
 * 获取商品SKU列表（用于销售订单选择商品）
 */
export function getProductSkuList(params?: {
  page?: number;
  pageSize?: number;
  keyword?: string;
  warehouseId?: number;
}) {
  return get<{
    records: Array<{
      id: number;
      skuCode: string;
      productName: string;
      unit: string;
      price: number;
      stockQuantity?: number;
    }>;
    total: number;
  }>('/api/product/sku/list', params);
}

/**
 * 更新商品
 */
export function updateProduct(id: number, data: any) {
  return put(`/api/product/${id}`, data);
}

/**
 * 停用/启用商品（薄封装，PUT 只传 status）
 */
export function updateProductStatus(id: number, status: 0 | 1) {
  return put(`/api/product/${id}`, { status });
}

/**
 * 删除商品
 */
export function deleteProduct(id: number) {
  return del(`/api/product/${id}`);
}

/**
 * 获取商品分类树
 */
export function getCategoryTree() {
  return get<Array<{
    id: number;
    label: string;
    parentId: number | null;
    children: any[];
  }>>('/api/product/category/tree');
}

// ============ 库存模块 ============

/**
 * 分页查询库存
 */
export function getInventoryList(params: {
  page?: number;
  pageSize?: number;
  warehouseId?: number;
  skuId?: number;
  keyword?: string;
  lowStock?: string;
}) {
  return get<{
    records: Array<{
      id: number;
      warehouseId: number;
      warehouseName: string;
      skuId: number;
      skuCode: string;
      productName: string;
      quantity: number;
      availableQuantity: number;
      lockedQuantity: number;
      avgCost: number;
    }>;
    total: number;
  }>('/api/inventory/list', params);
}

// ============ 供应商模块 ============

/**
 * 分页查询供应商
 */
export function getSupplierList(params: {
  page?: number;
  pageSize?: number;
  keyword?: string;
}) {
  return get<{
    records: any[];
    total: number;
  }>('/api/supplier/list', params);
}

/**
 * 新增供应商
 */
export function createSupplier(data: any) {
  return post('/api/supplier', data);
}

/**
 * 修改供应商
 */
export function updateSupplier(id: number, data: any) {
  return put(`/api/supplier/${id}`, data);
}

/**
 * 删除供应商（逻辑删除）
 */
export function deleteSupplier(id: number) {
  return del(`/api/supplier/${id}`);
}

// ============ 客户模块 ============

/**
 * 分页查询客户
 */
export function getCustomerList(params: {
  page?: number;
  pageSize?: number;
  keyword?: string;
}) {
  return get<{
    records: any[];
    total: number;
  }>('/api/customer/list', params);
}

/**
 * 新增客户
 */
export function createCustomer(data: any) {
  return post('/api/customer', data);
}

/**
 * 修改客户
 */
export function updateCustomer(id: number, data: any) {
  return put(`/api/customer/${id}`, data);
}

/**
 * 删除客户（逻辑删除）
 */
export function deleteCustomer(id: number) {
  return del(`/api/customer/${id}`);
}

/**
 * 获取客户详情
 */
export function getCustomerDetail(id: number) {
  return get(`/api/customer/${id}`);
}

// ============ 供应商模块 ============

/**
 * 获取供应商详情
 */
export function getSupplierDetail(id: number) {
  return get(`/api/supplier/${id}`);
}

// ============ 仓库模块 ============

/**
 * 分页查询仓库
 */
export function getWarehouseList(params: {
  page?: number;
  pageSize?: number;
  keyword?: string;
}) {
  return get<{
    records: any[];
    total: number;
  }>('/api/warehouse/list', params);
}

/**
 * 新增仓库
 */
export function createWarehouse(data: any) {
  return post('/api/warehouse', data);
}

/**
 * 修改仓库
 */
export function updateWarehouse(id: number, data: any) {
  return put(`/api/warehouse/${id}`, data);
}

/**
 * 删除仓库（逻辑删除）
 */
export function deleteWarehouse(id: number) {
  return del(`/api/warehouse/${id}`);
}

/**
 * 获取仓库详情
 */
export function getWarehouseDetail(id: number) {
  return get(`/api/warehouse/${id}`);
}

// ============ 账户模块 ============

/**
 * 分页查询银行账户
 */
export function getBankAccountList(params: {
  page?: number;
  pageSize?: number;
  keyword?: string;
}) {
  return get<{
    records: any[];
    total: number;
  }>('/api/finance/bank-account/list', params);
}

/**
 * 新增银行账户
 */
export function createBankAccount(data: any) {
  return post('/api/finance/bank-account/create', data);
}

/**
 * 修改银行账户
 */
export function updateBankAccount(id: number, data: any) {
  return put('/api/finance/bank-account/update', { ...data, id });
}

/**
 * 设置银行账户状态（逻辑删除/停用）
 */
export function setBankAccountStatus(id: number, status: number) {
  return put('/api/finance/bank-account/status', { id, status });
}

/**
 * 获取银行账户详情
 */
export function getBankAccountDetail(id: number) {
  return get(`/api/finance/bank-account/${id}`);
}

// ============ 采购订单模块 ============

/**
 * 分页查询采购订单
 */
export function getPurchaseOrderList(params: {
  page?: number;
  pageSize?: number;
  status?: string[];
  supplierId?: number;
  supplierName?: string;
  orderNo?: string;
  warehouseId?: number;
  startDate?: string;
  endDate?: string;
}) {
  return get<{
    records: any[];
    total: number;
  }>('/api/purchase-orders/page', params);
}

/**
 * 获取采购订单详情
 */
export function getPurchaseOrderDetail(id: number) {
  return get<any>(`/api/purchase-orders/${id}`);
}

/**
 * 获取采购订单明细
 */
export function getPurchaseOrderItems(id: number) {
  return get<any[]>(`/api/purchase-orders/${id}/items`);
}

/**
 * 更新采购订单
 */
export function updatePurchaseOrder(id: number, data: any) {
  return put(`/api/purchase-orders/${id}`, data);
}

/**
 * 删除采购订单
 */
export function deletePurchaseOrder(id: number) {
  return del(`/api/purchase-orders/${id}`);
}

/**
 * 创建采购订单
 */
export function createPurchaseOrder(data: {
  supplierId: number;
  warehouseId?: number;
  orderDate: string;
  totalAmount: number;
  items: Array<{
    skuId: number;
    unitPrice: number;
    quantity: number;
  }>;
}) {
  return post('/api/purchase-orders', data);
}

/**
 * 提交采购订单
 */
export function submitPurchaseOrder(id: number) {
  return post(`/api/purchase-orders/${id}/submit`, {});
}

/**
 * 审批采购订单
 */
export function approvePurchaseOrder(id: number, data: {
  action: 'APPROVE' | 'REJECT';
  warehouseId?: number;
  bankAccountId?: number;
  comment?: string;
}) {
  return put(`/api/purchase-orders/${id}/approve`, data);
}

/**
 * 取消采购订单
 */
export function cancelPurchaseOrder(id: number) {
  return post(`/api/purchase-orders/${id}/cancel`, {});
}

// ============ 销售订单模块 ============

/**
 * 分页查询销售订单
 */
export function getSalesOrderList(params: {
  page?: number;
  pageSize?: number;
  status?: string;
  customerId?: number;
}) {
  return get<{
    records: any[];
    total: number;
  }>('/api/sales/order/list', params);
}

/**
 * 创建销售订单
 */
export function createSalesOrder(data: {
  customerId: number;
  warehouseId?: number;
  accountId?: number;
  orderDate: string;
  totalAmount: number;
  deliveryDate?: string;
  paymentMethod?: string;
  contactName?: string;
  contactPhone?: string;
  shippingAddress?: string;
  remark?: string;
  items: Array<{
    skuId: number;
    unitPrice: number;
    quantity: number;
  }>;
}) {
  return post('/api/sales/order', data);
}

/**
 * 提交销售订单
 */
export function submitSalesOrder(id: number) {
  return post(`/api/sales/order/${id}/submit`, {});
}

/**
 * 审批销售订单
 * 后端期望 @RequestParam(query string) 格式: ?action=APPROVE&warehouseId=&bankAccountId=
 */
export function approveSalesOrder(id: number, data: {
  action: 'APPROVE' | 'REJECT';
  warehouseId: number;
  bankAccountId?: number;
  comment?: string;
}) {
  const params: string[] = [];
  if (data.action) params.push('action=' + encodeURIComponent(data.action));
  if (data.warehouseId) params.push('warehouseId=' + encodeURIComponent(data.warehouseId));
  if (data.bankAccountId) params.push('bankAccountId=' + encodeURIComponent(data.bankAccountId));
  if (data.comment) params.push('comment=' + encodeURIComponent(data.comment));
  const queryString = params.length > 0 ? '?' + params.join('&') : '';
  return put(`/api/sales/order/${id}/approve${queryString}`, {});
}

/**
 * 获取销售订单详情
 */
export function getSalesOrderDetail(id: number) {
  return get<any>(`/api/sales/order/${id}`);
}

/**
 * 获取销售订单明细
 */
export function getSalesOrderItems(id: number) {
  return get<any[]>(`/api/sales/order/${id}/items`);
}

/**
 * 更新销售订单
 */
export function updateSalesOrder(id: number, data: {
  customerId?: number;
  accountId?: number;
  orderDate?: string;
  totalAmount?: number;
  warehouseId?: number;
  deliveryDate?: string;
  paymentMethod?: string;
  contactName?: string;
  contactPhone?: string;
  shippingAddress?: string;
  remark?: string;
  attachmentUrls?: string[];
  items?: Array<{
    skuId: number;
    unitPrice: number;
    quantity: number;
  }>;
}) {
  return put(`/api/sales/order/${id}`, data);
}

/**
 * 删除销售订单
 */
export function deleteSalesOrder(id: number) {
  return del(`/api/sales/order/${id}`);
}

/**
 * 取消销售订单
 */
export function cancelSalesOrder(id: number) {
  return post(`/api/sales/order/${id}/cancel`, {});
}

// ============ 统一订单模块 ============

/**
 * 获取当前用户的所有订单（采购 + 销售 + 入库 + 出库 + 调拨 + 收款 + 付款 + 报销）
 */
export function getMyOrders(params: {
  page?: number;
  pageSize?: number;
  bizType?: 'PURCHASE' | 'SALES' | 'STOCK_IN' | 'STOCK_OUT' | 'TRANSFER' | 'RECEIPT' | 'PAYMENT' | 'EXPENSE';
}) {
  return get<{
    records: Array<{
      id: number;
      bizType: string;
      bizTypeName: string;
      status: string;
      statusName: string;
      bizNo: string;
      amount: number;
      partyName: string;
      createdAt: string;
      creatorName?: string;
    }>;
    total: number;
    page: number;
    pageSize: number;
  }>('/api/orders/my', params);
}

// ============ 财务模块 ============

/**
 * 获取所有账户
 */
export function getAllAccounts() {
  return get<Array<{
    id: number;
    accountName: string;
    accountNo: string;
    bankName: string;
    accountType: string;
    balance: number;
    status: string;
    isDefault: string;
  }>>('/api/finance/bank-account/list', {});
}

/**
 * 分页查询应付单
 */
export function getPayableList(params: { page?: number; pageSize?: number; status?: string[] }) {
  return get<{ records: any[]; total: number }>('/api/finance/payable/list', params);
}

/**
 * 获取应付单详情
 */
export function getPayableDetail(id: number) {
  return get<any>(`/api/finance/payable/${id}`);
}

/**
 * 获取应付单统计汇总
 */
export function getPayableSummary(params?: { tenantId?: number }) {
  return get<{
    totalAmount: number;
    totalPaid: number;
    totalUnpaid: number;
    pendingCount: number;
    paidCount: number;
    overdueCount: number;
    totalCount: number;
  }>('/api/finance/payable/summary', params);
}

/**
 * 获取可付款的应付单列表
 */
export function getUnpaidPayables() {
  return get<any[]>('/api/finance/payable/unpaid');
}

/**
 * 分页查询应收单
 */
export function getReceivableList(params: { page?: number; pageSize?: number; status?: string[] }) {
  return get<{ records: any[]; total: number }>('/api/finance/receivable/list', params);
}

/**
 * 获取应收单详情
 */
export function getReceivableDetail(id: number) {
  return get<any>(`/api/finance/receivable/${id}`);
}

/**
 * 获取应收单统计汇总
 */
export function getReceivableSummary(params?: { tenantId?: number }) {
  return get<{
    totalAmount: number;
    totalReceived: number;
    totalUnreceived: number;
    pendingCount: number;
    receivedCount: number;
    overdueCount: number;
    totalCount: number;
  }>('/api/finance/receivable/summary', params);
}

/**
 * 获取可收款的应收单列表
 */
export function getUnreceivedReceivables() {
  return get<any[]>('/api/finance/receivable/unreceived');
}

// ============ 审批中心 ============

/**
 * 待我审批
 */
export function getPendingApprovals(params: { page?: number; pageSize?: number }) {
  return get<{ records: any[]; total: number }>('/api/approval/pending', params);
}

/**
 * 我已审批
 */
export function getApprovedApprovals(params: { page?: number; pageSize?: number }) {
  return get<{ records: any[]; total: number }>('/api/approval/done', params);
}

// ============ 审批流程模块 ============

/**
 * 获取单据审批历史
 */
export function getProcessHistory(bizType: string, bizId: number) {
  return get<{
    processInstanceId: string;
    processDefinitionName: string;
    startedBy: string;
    startedAt: string;
    finished: boolean;
    currentNode: string;
    resultText: string;
    historyNodes: Array<{
      nodeName: string;
      nodeType: string;
      assignee: string;
      assigneeName: string;
      action: string;
      actionText: string;
      startTime: string;
      endTime: string;
      duration: string;
      comment: string;
    }>;
    diagramUrl: string;
  }>(`/api/process/history/${bizType}/${bizId}`);
}

/**
 * 获取当前审批节点
 */
export function getCurrentTask(bizType: string, bizId: number) {
  return get<{
    taskId: string;
    taskName: string;
    taskDefinitionKey: string;
    assignee: string;
    assigneeName: string;
    dueDate: string;
    priority: string;
    suspended: boolean;
  } | null>(`/api/process/current/${bizType}/${bizId}`);
}

/**
 * 发送审批提醒
 */
export function sendApprovalReminder(taskId: string) {
  return post('/api/process/reminder', { taskId });
}

/**
 * 提交审批（启动流程）
 */
export function submitForApproval(bizType: string, bizId: number, processKey: string) {
  return post('/api/process/submit', {
    bizType,
    bizId,
    processKey
  });
}

// ============ 仪表盘/首页统计 ============

/**
 * 获取首页统计数据
 */
export function getDashboardStats() {
  return get<{
    warehouseCount: number;
    productCount: number;
    skuCount: number;
    lowStockCount: number;
    pendingPurchase: number;
    pendingSales: number;
    receivableAmount: number;
    payableAmount: number;
  }>('/api/dashboard/stats');
}

// ============ 报表模块 ============

/**
 * 库存报表
 */
export function getInventoryReport(params?: { warehouseId?: number }) {
  return get('/api/report/inventory', params || {});
}

/**
 * 库存趋势
 */
export function getInventoryTrend(params?: { startDate?: string; endDate?: string }) {
  return get('/api/report/inventory-trend', params || {});
}

/**
 * 采销趋势
 */
export function getPurchaseSalesTrend(params?: { startDate?: string; endDate?: string }) {
  return get('/api/report/purchase-sales-trend', params || {});
}

/**
 * 总体概览
 */
export function getReportSummary() {
  return get('/api/report/summary');
}

/**
 * 采购报表
 */
export function getPurchaseReport(params?: { startDate?: string; endDate?: string }) {
  return get('/api/report/purchase', params || {});
}

/**
 * 销售报表
 */
export function getSalesReport(params?: { startDate?: string; endDate?: string }) {
  return get('/api/report/sales', params || {});
}

/**
 * 财务报表
 */
export function getFinanceReport() {
  return get('/api/report/finance');
}

// ============ 单据字段配置模块 ============

/**
 * 单据字段配置
 */
export interface DocumentFieldConfig {
  id: number;
  tenantId?: number;
  documentType: string;
  fieldKey: string;
  fieldName: string;
  fieldType: string;
  defaultValue: string;
  isVisible: number;
  isRequired: number;
  sortOrder: number;
  enabled: number;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * 单据类型
 */
export type DocumentType =
  | 'PURCHASE_ORDER' | 'PURCHASE_ORDER_ITEM' | 'SUPPLIER'
  | 'SALES_ORDER' | 'SALES_ORDER_ITEM' | 'CUSTOMER'
  | 'CUSTOMER_CLASS' | 'CUSTOMER_PRICE' | 'INVENTORY'
  | 'INVENTORY_LOG' | 'STOCK_IN_ORDER' | 'STOCK_IN_ORDER_ITEM'
  | 'STOCK_OUT_ORDER' | 'STOCK_OUT_ORDER_ITEM'
  | 'STOCK_TRANSFER_ORDER' | 'STOCK_TRANSFER_ORDER_ITEM'
  | 'FINANCE_ACCOUNT' | 'ACCOUNT_RECEIVABLE' | 'ACCOUNT_PAYABLE'
  | 'FINANCE_PAYMENT_ORDER' | 'FINANCE_RECEIPT_ORDER'
  | 'ACCOUNT_TRANSFER' | 'ACCOUNT_INITIAL_BALANCE'
  | 'FINANCE_RECORD' | 'PRODUCT' | 'PRODUCT_SKU'
  | 'PRODUCT_CATEGORY' | 'WAREHOUSE'
  | 'EXPENSE_REIMBURSEMENT' | 'SYS_USER';

/**
 * 获取单据字段配置列表
 */
export function getDocumentFieldConfigList(documentType: DocumentType) {
  return get<DocumentFieldConfig[]>(`/api/system/document-field-config/list/${documentType}`);
}

/**
 * 获取单据字段配置详情
 */
export function getDocumentFieldConfigDetail(id: number) {
  return get<DocumentFieldConfig>(`/api/system/document-field-config/${id}`);
}

/**
 * 新增单据字段配置
 */
export function createDocumentFieldConfig(data: Partial<DocumentFieldConfig>) {
  return post('/api/system/document-field-config', data);
}

/**
 * 批量保存单据字段配置
 */
export function batchSaveDocumentFieldConfig(documentType: DocumentType, data: Partial<DocumentFieldConfig>[]) {
  return post(`/api/system/document-field-config/batch/${documentType}`, data);
}

/**
 * 更新单据字段配置
 */
export function updateDocumentFieldConfig(id: number, data: Partial<DocumentFieldConfig>) {
  return put(`/api/system/document-field-config/${id}`, data);
}

/**
 * 删除单据字段配置
 */
export function deleteDocumentFieldConfig(id: number) {
  return del(`/api/system/document-field-config/${id}`);
}

/**
 * 初始化单据自定义字段
 */
export function initDocumentFieldConfig(documentType: DocumentType) {
  return post(`/api/system/document-field-config/init/${documentType}`, {});
}

// ============ 请购单模块 ============

/**
 * 获取请购单列表
 */
export function getProcurementRequestList(params: {
  page?: number;
  pageSize?: number;
  status?: string;
  requisitionNo?: string;
  title?: string;
  applicantName?: string;
  startDate?: string;
  endDate?: string;
}) {
  return get<{ records: any[]; total: number }>('/api/purchase-requisitions/page', params);
}

/**
 * 获取请购单详情
 */
export function getProcurementRequestDetail(id: number) {
  return get<any>(`/api/purchase-requisitions/${id}`);
}

/**
 * 获取请购单明细
 */
export function getProcurementRequestItems(id: number) {
  return get<any[]>(`/api/purchase-requisitions/${id}/items`);
}

/**
 * 创建请购单
 */
export function createProcurementRequest(data: {
  title: string;
  departmentId?: number;
  priority?: string;
  purchaseType?: string;
  expectedDate: string;
  reason: string;
  contactName?: string;
  contactPhone?: string;
  requireApproval?: number;
  budgetAmount?: number;
  remark?: string;
  items: Array<{
    skuId: number;
    skuName: string;
    specs?: string;
    unit?: string;
    quantity: number;
    unitPrice?: number;
    amount?: number;
    deliveryDate?: string;
    supplierId?: number;
    supplierName?: string;
  }>;
}) {
  return post('/api/purchase-requisitions', data);
}

/**
 * 提交请购单
 */
export function submitProcurementRequest(id: number) {
  return post(`/api/procurement-request/${id}/submit`, {});
}

/**
 * 审批通过请购单
 */
export function approveProcurementRequest(id: number, data: { comment?: string }) {
  return post(`/api/procurement-request/${id}/approve`, data);
}

/**
 * 审批拒绝请购单
 */
export function rejectProcurementRequest(id: number, data: { comment?: string }) {
  return post(`/api/procurement-request/${id}/reject`, data);
}

/**
 * 请购单转为采购订单
 */
export function convertToPurchaseOrder(id: number, data: {
  supplierId: number;
  warehouseId: number;
  paymentMethod?: string;
}) {
  return post(`/api/procurement-request/${id}/convert`, data);
}

// ============ 文件上传 ============

/**
 * 上传商品图片
 */
export function uploadImage(filePath: string, bizType: string = 'PRODUCT', bizId?: number) {
  let app: IAppOption | null = null;
  try {
    app = getApp<IAppOption>({ allowDefault: true } as any);
  } catch (e) {
    app = null;
  }
  const token = app?.globalData?.token || wx.getStorageSync('token');
  const baseUrl = app?.globalData?.baseUrl || BASE_URL;
  const formData: Record<string, string> = {
    bizType: String(bizType || 'PRODUCT'),
  };
  const normalizedBizId = Number(bizId);
  if (Number.isFinite(normalizedBizId) && normalizedBizId > 0) {
    formData.bizId = String(normalizedBizId);
  }

  return new Promise<{
    id: number;
    fileName: string;
    fileUrl: string;
    fileSize: number;
  }>((resolve, reject) => {
    wx.uploadFile({
      url: `${baseUrl}/api/attachment/upload`,
      filePath,
      name: 'file',
      formData,
      header: {
        Authorization: `Bearer ${token}`,
      },
      success: (res) => {
        const data = JSON.parse(res.data);
        if (data.code === 0 || data.code === 200 || data.success) {
          resolve(data.data);
        } else {
          reject(new Error(data.message));
        }
      },
      fail: reject,
    });
  });
}

// ============ 商品分类模块 ============

/**
 * 获取商品分类树
 */
/**
 * Upload a file selected from the AI assistant panel.
 */
export function uploadAiAssistantFile(filePath: string, fileName?: string) {
  return uploadImage(filePath, 'AI_ASSISTANT').then((result) => ({
    ...result,
    fileName: result.fileName || fileName || '',
  }));
}

export function getCategoryTree() {
  return get<Array<{
    id: number;
    name: string;
    parentId: number;
    children?: any[];
  }>>('/api/product/category/tree');
}

/**
 * 获取商品分类列表
 */
export function getCategoryList(params?: {
  page?: number;
  pageSize?: number;
  keyword?: string;
}) {
  return get<{
    records: any[];
    total: number;
  }>('/api/product/category/list', params);
}

/**
 * 获取商品分类详情
 */
export function getCategoryDetail(id: number) {
  return get(`/api/product/category/${id}`);
}

/**
 * 新增商品分类
 */
export function createCategory(data: {
  name: string;
  parentId?: number;
  sort?: number;
}) {
  return post('/api/product/category', data);
}

/**
 * 更新商品分类
 */
export function updateCategory(id: number, data: {
  name?: string;
  parentId?: number;
  sort?: number;
}) {
  return put(`/api/product/category/${id}`, data);
}

/**
 * 删除商品分类
 */
export function deleteCategory(id: number) {
  return del(`/api/product/category/${id}`);
}

// ============ SKU模块 ============

/**
 * 获取SKU列表
 */
export function getSkuList(params: {
  page?: number;
  pageSize?: number;
  keyword?: string;
  productId?: number;
}) {
  return get<{
    records: any[];
    total: number;
  }>('/api/product/sku/list', params);
}

/**
 * 通过条码查询SKU
 */
export function getSkuByBarcode(barcode: string) {
  return get(`/api/product/sku/barcode/${barcode}`);
}

/**
 * 获取SKU详情
 */
export function getSkuDetail(id: number) {
  return get(`/api/product/sku/${id}`);
}

/**
 * 新增SKU
 */
export function createSku(data: any) {
  return post('/api/product/sku', data);
}

/**
 * 更新SKU
 */
export function updateSku(id: number, data: any) {
  return put(`/api/product/sku/${id}`, data);
}

/**
 * 删除SKU
 */
export function deleteSku(id: number) {
  return del(`/api/product/sku/${id}`);
}

// ============ 客户分类模块 ============

/**
 * 获取客户分类列表
 */
export function getCustomerClassList(params?: {
  page?: number;
  pageSize?: number;
  keyword?: string;
}) {
  return get<{
    records: any[];
    total: number;
  }>('/api/customer/class/list', params);
}

/**
 * 获取所有客户分类（不分页）
 */
export function getAllCustomerClasses() {
  return get<any[]>('/api/customer/class/all');
}

/**
 * 获取客户分类详情
 */
export function getCustomerClassDetail(id: number) {
  return get(`/api/customer/class/${id}`);
}

/**
 * 新增客户分类
 */
export function createCustomerClass(data: {
  className: string;
  parentId?: number;
  sort?: number;
}) {
  return post('/api/customer/class/create', data);
}

/**
 * 更新客户分类
 */
export function updateCustomerClass(id: number, data: {
  className?: string;
  parentId?: number;
  sort?: number;
}) {
  return put('/api/customer/class/update', { id, ...data });
}

/**
 * 删除客户分类
 */
export function deleteCustomerClass(id: number) {
  return del(`/api/customer/class/${id}`);
}

// ============ 供应商价格模块 ============

/**
 * 获取供应商价格列表
 */
export function getSupplierPriceList(params: {
  page?: number;
  pageSize?: number;
  supplierId?: number;
  skuId?: number;
}) {
  return get<{
    records: any[];
    total: number;
  }>('/api/purchase/supplier-price/list', params);
}

/**
 * 按供应商获取价格
 */
export function getSupplierPriceBySupplier(supplierId: number) {
  return get(`/api/purchase/supplier-price/by-supplier/${supplierId}`);
}

/**
 * 获取SKU最优价格
 */
export function getBestPrice(skuId: number) {
  return get(`/api/purchase/supplier-price/best-price/${skuId}`);
}

/**
 * 获取供应商价格详情
 */
export function getSupplierPriceDetail(id: number) {
  return get(`/api/purchase/supplier-price/${id}`);
}

/**
 * 新增/更新供应商价格
 */
export function createSupplierPrice(data: {
  supplierId: number;
  skuId: number;
  price: number;
  minQuantity?: number;
  effectiveDate?: string;
  expiryDate?: string;
}) {
  return post('/api/purchase/supplier-price', data);
}

/**
 * 批量保存供应商价格
 */
export function batchSaveSupplierPrice(data: any[]) {
  return post('/api/purchase/supplier-price/batch-price', data);
}

/**
 * 删除供应商价格
 */
export function deleteSupplierPrice(id: number) {
  return del(`/api/purchase/supplier-price/${id}`);
}

// ============ 数据字典模块 ============

/**
 * 获取所有字典（带项）
 */
export function getAllDicts() {
  return get<any[]>('/api/system/dict/all');
}

/**
 * 获取字典列表
 */
export function getDictList(params?: {
  page?: number;
  pageSize?: number;
  keyword?: string;
}) {
  return get<{
    records: any[];
    total: number;
  }>('/api/system/dict/list', params);
}

/**
 * 获取字典详情
 */
export function getDictDetail(id: number) {
  return get(`/api/system/dict/${id}`);
}

/**
 * 新增字典
 */
export function createDict(data: {
  dictName: string;
  dictCode: string;
  description?: string;
}) {
  return post('/api/system/dict', data);
}

/**
 * 更新字典
 */
export function updateDict(id: number, data: {
  dictName?: string;
  dictCode?: string;
  description?: string;
}) {
  return put(`/api/system/dict/${id}`, data);
}

/**
 * 删除字典
 */
export function deleteDict(id: number) {
  return del(`/api/system/dict/${id}`);
}

/**
 * 获取字典项列表
 */
export function getDictItems(dictId: number) {
  return get(`/api/system/dict/items/${dictId}`);
}

/**
 * 新增字典项
 */
export function createDictItem(data: {
  dictId: number;
  itemText: string;
  itemValue: string;
  sort?: number;
}) {
  return post('/api/system/dict/items', data);
}

/**
 * 更新字典项
 */
export function updateDictItem(id: number, data: {
  itemText?: string;
  itemValue?: string;
  sort?: number;
}) {
  return put(`/api/system/dict/items/${id}`, data);
}

/**
 * 删除字典项
 */
export function deleteDictItem(id: number) {
  return del(`/api/system/dict/items/${id}`);
}

// ============ 单据类型模块 ============

/**
 * 获取所有启用的单据类型
 */
export function getBillTypes() {
  return get<any[]>('/api/bill-types');
}

/**
 * 获取单据类型详情
 */
export function getBillTypeDetail(id: number) {
  return get(`/api/bill-types/${id}`);
}

/**
 * 通过编码获取单据类型
 */
export function getBillTypeByCode(code: string) {
  return get(`/api/bill-types/code/${code}`);
}

// ============ 销售退货模块 ============

/**
 * 分页查询销售退货单
 */
export function getSalesReturnList(params: {
  page?: number;
  pageSize?: number;
  status?: string;
  customerId?: number;
  warehouseId?: number;
  returnNo?: string;
  startDate?: string;
  endDate?: string;
}) {
  return get<{ records: any[]; total: number }>('/api/sales-return/list', params);
}

/**
 * 获取销售退货单详情
 */
export function getSalesReturnDetail(id: number) {
  return get<any>(`/api/sales-return/${id}`);
}

/**
 * 获取销售退货单明细
 */
export function getSalesReturnItems(id: number) {
  return get<any[]>(`/api/sales-return/${id}/items`);
}

/**
 * 创建销售退货单
 */
export function createSalesReturn(data: {
  salesOrderId: number;
  warehouseId: number;
  returnDate: string;
  returnReason?: string;
  items: Array<{ skuId: number; quantity: number; unitPrice: number }>;
}) {
  return post('/api/sales-return', data);
}

/**
 * 更新销售退货单
 */
export function updateSalesReturn(id: number, data: any) {
  return put(`/api/sales-return/${id}`, data);
}

/**
 * 删除销售退货单
 */
export function deleteSalesReturn(id: number) {
  return del(`/api/sales-return/${id}`);
}

/**
 * 提交销售退货单
 */
export function submitSalesReturn(id: number) {
  return post(`/api/sales-return/${id}/submit`, {});
}

/**
 * 取消销售退货单
 */
export function cancelSalesReturn(id: number) {
  return post(`/api/sales-return/${id}/cancel`, {});
}

/**
 * 审批销售退货单
 */
export function approveSalesReturn(id: number, data: {
  action: 'APPROVE' | 'REJECT';
  rejectReason?: string;
}) {
  const params: string[] = [];
  if (data.action) params.push('action=' + encodeURIComponent(data.action));
  if (data.rejectReason) params.push('rejectReason=' + encodeURIComponent(data.rejectReason));
  const queryString = params.length > 0 ? '?' + params.join('&') : '';
  return put(`/api/sales-return/${id}/approve${queryString}`, {});
}

/**
 * 获取可退货的销售订单
 */
export function getReturnableSalesOrders(params: {
  page?: number;
  pageSize?: number;
  customerId?: number;
  orderNo?: string;
}) {
  return get<{ records: any[]; total: number }>('/api/sales/order/returnable', params);
}

/**
 * 获取销售订单的可退货明细
 */
export function getReturnableSalesItems(salesOrderId: number) {
  return get<{
    salesOrderNo: string;
    customerName: string;
    items: Array<{
      id: number;
      skuId: number;
      skuCode: string;
      skuName: string;
      unit: string;
      originalQuantity: number;
      returnedQuantity: number;
      availableQuantity: number;
      unitPrice: number;
    }>;
  }>(`/api/sales/order/${salesOrderId}/returnable-items`);
}

// ============ 公司模块 ============

/**
 * 获取当前租户下所有公司
 */
export function getCompaniesByTenant(tenantId: number) {
  return get<any[]>(`/api/admin/companies/by-tenant/${tenantId}`);
}

/**
 * 获取公司分页列表
 */
export function getCompanyList(params: {
  page?: number;
  pageSize?: number;
  keyword?: string;
}) {
  return get<{
    records: any[];
    total: number;
  }>('/api/admin/companies/page', params);
}

/**
 * 获取公司详情
 */
export function getCompanyDetail(id: number) {
  return get(`/api/admin/companies/${id}`);
}

/**
 * 新增公司
 */
export function createCompany(data: {
  companyName: string;
  companyCode: string;
  address?: string;
  contactName?: string;
  contactPhone?: string;
  taxNo?: string;
  bankName?: string;
  bankAccount?: string;
}) {
  return post('/api/admin/companies', data);
}

/**
 * 更新公司
 */
export function updateCompany(id: number, data: any) {
  return put(`/api/admin/companies/${id}`, data);
}

/**
 * 删除公司
 */
export function deleteCompany(id: number) {
  return del(`/api/admin/companies/${id}`);
}
