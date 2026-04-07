/**
 * API 服务模块
 * 封装所有与后端的接口调用
 */

import { get, post, put, del } from '../utils/request';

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
  }>('/api/auth/login', { username, password, tenantId });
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
  }>('/api/auth/login/phone', { phone, password });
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
  }>>('/api/auth/tenants', keyword ? { keyword } : {});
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
}) {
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
  }>('/api/product/list', params);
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
 * 更新商品
 */
export function updateProduct(id: number, data: any) {
  return put(`/api/product/${id}`, data);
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

// ============ 采购订单模块 ============

/**
 * 分页查询采购订单
 */
export function getPurchaseOrderList(params: {
  page?: number;
  pageSize?: number;
  status?: string;
  supplierId?: number;
}) {
  return get<{
    records: any[];
    total: number;
  }>('/api/purchase-orders/page', params);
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
  orderDate: string;
  totalAmount: number;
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
 */
export function approveSalesOrder(id: number, data: {
  action: 'APPROVE' | 'REJECT';
  warehouseId: number;
  bankAccountId?: number;
  comment?: string;
}) {
  return put(`/api/sales/order/${id}/approve`, data);
}

// ============ 统一订单模块 ============

/**
 * 获取当前用户的所有订单（采购 + 销售）
 */
export function getMyOrders(params: {
  page?: number;
  pageSize?: number;
  bizType?: 'PURCHASE' | 'SALES';
  status?: string;
}) {
  return get<{
    records: Array<{
      id: number;
      bizType: 'PURCHASE' | 'SALES';
      bizTypeName: string;
      status: string;
      statusName: string;
      bizNo: string;
      amount: number;
      partyName: string;
      createdAt: string;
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

// ============ 报表模块 ============

/**
 * 库存报表
 */
export function getInventoryReport() {
  return get('/api/report/inventory');
}

/**
 * 采购报表
 */
export function getPurchaseReport() {
  return get('/api/report/purchase');
}

/**
 * 销售报表
 */
export function getSalesReport() {
  return get('/api/report/sales');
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

// ============ 文件上传 ============

/**
 * 上传商品图片
 */
export function uploadImage(filePath: string, bizType: string = 'PRODUCT', bizId?: number) {
  const app = getApp<IAppOption>();
  const token = app?.globalData?.token;
  
  return new Promise<{
    id: number;
    fileName: string;
    fileUrl: string;
    fileSize: number;
  }>((resolve, reject) => {
    wx.uploadFile({
      url: `${app?.globalData?.baseUrl}/api/attachment/upload`,
      filePath,
      name: 'file',
      formData: { bizType, bizId: bizId?.toString() },
      header: {
        Authorization: `Bearer ${token}`,
      },
      success: (res) => {
        const data = JSON.parse(res.data);
        if (data.code === 0) {
          resolve(data.data);
        } else {
          reject(new Error(data.message));
        }
      },
      fail: reject,
    });
  });
}
