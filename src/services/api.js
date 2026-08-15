"use strict";
/**
 * API 服务模块
 * 封装所有与后端的接口调用
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = login;
exports.loginByPhone = loginByPhone;
exports.getTenants = getTenants;
exports.getCurrentUser = getCurrentUser;
exports.getCurrentUserPermissions = getCurrentUserPermissions;
exports.getAllWarehouses = getAllWarehouses;
exports.getWarehouseList = getWarehouseList;
exports.getWarehouseDetail = getWarehouseDetail;
exports.createWarehouse = createWarehouse;
exports.updateWarehouse = updateWarehouse;
exports.deleteWarehouse = deleteWarehouse;
exports.getBankAccountList = getBankAccountList;
exports.getBankAccountDetail = getBankAccountDetail;
exports.createBankAccount = createBankAccount;
exports.updateBankAccount = updateBankAccount;
exports.setBankAccountStatus = setBankAccountStatus;
exports.getProductList = getProductList;
exports.createProduct = createProduct;
exports.updateProduct = updateProduct;
exports.deleteProduct = deleteProduct;
exports.getCategoryTree = getCategoryTree;
exports.createCategory = createCategory;
exports.updateCategory = updateCategory;
exports.deleteCategory = deleteCategory;
exports.getInventoryList = getInventoryList;
exports.getSupplierList = getSupplierList;
exports.createSupplier = createSupplier;
exports.updateSupplier = updateSupplier;
exports.deleteSupplier = deleteSupplier;
exports.getSupplierDetail = getSupplierDetail;
exports.getSupplierPriceList = getSupplierPriceList;
exports.getSupplierPriceDetail = getSupplierPriceDetail;
exports.createSupplierPrice = createSupplierPrice;
exports.batchSaveSupplierPrice = batchSaveSupplierPrice;
exports.deleteSupplierPrice = deleteSupplierPrice;
exports.getDictList = getDictList;
exports.getDictDetail = getDictDetail;
exports.createDict = createDict;
exports.updateDict = updateDict;
exports.deleteDict = deleteDict;
exports.getDictItems = getDictItems;
exports.createDictItem = createDictItem;
exports.updateDictItem = updateDictItem;
exports.deleteDictItem = deleteDictItem;
exports.getCompaniesByTenant = getCompaniesByTenant;
exports.getCompanyList = getCompanyList;
exports.getCompanyDetail = getCompanyDetail;
exports.createCompany = createCompany;
exports.updateCompany = updateCompany;
exports.deleteCompany = deleteCompany;
exports.getCustomerList = getCustomerList;
exports.createCustomer = createCustomer;
exports.updateCustomer = updateCustomer;
exports.deleteCustomer = deleteCustomer;
exports.getCustomerClassList = getCustomerClassList;
exports.createCustomerClass = createCustomerClass;
exports.updateCustomerClass = updateCustomerClass;
exports.deleteCustomerClass = deleteCustomerClass;
exports.getPurchaseOrderList = getPurchaseOrderList;
exports.getPurchaseOrderDetail = getPurchaseOrderDetail;
exports.getPurchaseOrderItems = getPurchaseOrderItems;
exports.updatePurchaseOrder = updatePurchaseOrder;
exports.deletePurchaseOrder = deletePurchaseOrder;
exports.createPurchaseOrder = createPurchaseOrder;
exports.submitPurchaseOrder = submitPurchaseOrder;
exports.approvePurchaseOrder = approvePurchaseOrder;
exports.cancelPurchaseOrder = cancelPurchaseOrder;
exports.getSalesOrderList = getSalesOrderList;
exports.createSalesOrder = createSalesOrder;
exports.submitSalesOrder = submitSalesOrder;
exports.approveSalesOrder = approveSalesOrder;
exports.getSalesOrderDetail = getSalesOrderDetail;
exports.getSalesOrderItems = getSalesOrderItems;
exports.updateSalesOrder = updateSalesOrder;
exports.deleteSalesOrder = deleteSalesOrder;
exports.cancelSalesOrder = cancelSalesOrder;
exports.getProductSkuList = getProductSkuList;
exports.getAllAccounts = getAllAccounts;
exports.getPayableList = getPayableList;
exports.getPayableDetail = getPayableDetail;
exports.getPayableSummary = getPayableSummary;
exports.getUnpaidPayables = getUnpaidPayables;
exports.createPayable = createPayable;
exports.updatePayable = updatePayable;
exports.deletePayable = deletePayable;
exports.getReceivableList = getReceivableList;
exports.getReceivableDetail = getReceivableDetail;
exports.getReceivableSummary = getReceivableSummary;
exports.getUnreceivedReceivables = getUnreceivedReceivables;
exports.createReceivable = createReceivable;
exports.updateReceivable = updateReceivable;
exports.deleteReceivable = deleteReceivable;
// ============ 付款单模块（已删除）============
// 原 getPaymentList / getPaymentDetail / createPayment 函数（指向不存在的 /api/finance/payment/*）已删除，
// 请使用下面的 getPaymentOrderList / getPaymentOrderDetail / createPaymentOrder（指向 /api/finance/payment-order/*）

// ============ 收款单模块（已删除）============
// 原 getReceiptList / getReceiptDetail / createReceipt 函数（指向不存在的 /api/finance/receipt/*）已删除，
// 请使用下面的 getReceiptOrderList / getReceiptOrderDetail / createReceiptOrder（指向 /api/finance/receipt-order/*）
exports.getTransferList = getTransferList;
exports.getTransferDetail = getTransferDetail;
exports.createTransfer = createTransfer;
exports.completeTransfer = completeTransfer;
exports.cancelTransfer = cancelTransfer;
exports.getStockInList = getStockInList;
exports.getStockInDetail = getStockInDetail;
exports.createStockIn = createStockIn;
exports.submitStockIn = submitStockIn;
exports.approveStockIn = approveStockIn;
exports.rejectStockIn = rejectStockIn;
exports.getStockOutList = getStockOutList;
exports.getStockOutDetail = getStockOutDetail;
exports.createStockOut = createStockOut;
exports.submitStockOut = submitStockOut;
exports.approveStockOut = approveStockOut;
exports.rejectStockOut = rejectStockOut;
exports.cancelStockOut = cancelStockOut;
exports.getTransferOrderList = getTransferOrderList;
exports.getTransferOrderDetail = getTransferOrderDetail;
exports.createTransferOrder = createTransferOrder;
exports.submitTransferOrder = submitTransferOrder;
exports.completeTransferOrder = completeTransferOrder;
exports.cancelTransferOrder = cancelTransferOrder;
exports.getExpenseList = getExpenseList;
exports.getExpenseDetail = getExpenseDetail;
exports.createExpense = createExpense;
exports.submitExpense = submitExpense;
exports.cancelExpense = cancelExpense;
exports.getProcurementRequestList = getProcurementRequestList;
exports.getProcurementRequestDetail = getProcurementRequestDetail;
exports.createProcurementRequest = createProcurementRequest;
exports.submitProcurementRequest = submitProcurementRequest;
exports.cancelProcurementRequest = cancelProcurementRequest;
exports.approveProcurementRequest = approveProcurementRequest;
exports.rejectProcurementRequest = rejectProcurementRequest;
exports.getPaymentOrderList = getPaymentOrderList;
exports.getPaymentOrderDetail = getPaymentOrderDetail;
exports.createPaymentOrder = createPaymentOrder;
exports.submitPaymentOrder = submitPaymentOrder;
exports.approvePaymentOrder = approvePaymentOrder;
exports.payPaymentOrder = payPaymentOrder;
exports.cancelPaymentOrder = cancelPaymentOrder;
exports.deletePaymentOrder = deletePaymentOrder;
exports.getReceiptOrderList = getReceiptOrderList;
exports.getReceiptOrderDetail = getReceiptOrderDetail;
exports.createReceiptOrder = createReceiptOrder;
exports.submitReceiptOrder = submitReceiptOrder;
exports.approveReceiptOrder = approveReceiptOrder;
exports.receiveReceiptOrder = receiveReceiptOrder;
exports.cancelReceiptOrder = cancelReceiptOrder;
exports.deleteReceiptOrder = deleteReceiptOrder;
exports.getApprovalPending = getApprovalPending;
exports.getApprovalDone = getApprovalDone;
exports.getApprovalNodesByInstance = getApprovalNodesByInstance;
exports.getApprovalDetailByBiz = getApprovalDetailByBiz;
exports.approveApprovalNode = approveApprovalNode;
exports.rejectApprovalNode = rejectApprovalNode;
exports.withdrawApprovalInstance = withdrawApprovalInstance;
exports.getRecallAvailability = getRecallAvailability;
exports.getPendingApprovals = getPendingApprovals;
exports.getApprovedApprovals = getApprovedApprovals;
exports.getProcessHistory = getProcessHistory;
exports.getCurrentTask = getCurrentTask;
exports.sendApprovalReminder = sendApprovalReminder;
exports.submitForApproval = submitForApproval;
exports.getDashboardStats = getDashboardStats;
exports.getMyOrders = getMyOrders;
exports.getInventoryReport = getInventoryReport;
exports.getInventoryTrend = getInventoryTrend;
exports.getPurchaseSalesTrend = getPurchaseSalesTrend;
exports.getReportSummary = getReportSummary;
exports.getPurchaseReport = getPurchaseReport;
exports.getSalesReport = getSalesReport;
exports.getFinanceReport = getFinanceReport;
exports.uploadImage = uploadImage;
exports.uploadAiAssistantFile = uploadAiAssistantFile;
// ============ 销售退货模块 ============
exports.getSalesReturnList = getSalesReturnList;
exports.getSalesReturnDetail = getSalesReturnDetail;
exports.getSalesReturnItems = getSalesReturnItems;
exports.createSalesReturn = createSalesReturn;
exports.updateSalesReturn = updateSalesReturn;
exports.deleteSalesReturn = deleteSalesReturn;
exports.submitSalesReturn = submitSalesReturn;
exports.cancelSalesReturn = cancelSalesReturn;
exports.approveSalesReturn = approveSalesReturn;
exports.getReturnableSalesOrders = getReturnableSalesOrders;
exports.getReturnableSalesItems = getReturnableSalesItems;
exports.getCustomerDetail = getCustomerDetail;
// ============ 客户价格模块 ============
exports.getCustomerPriceList = getCustomerPriceList;
exports.getCustomerPriceByClass = getCustomerPriceByClass;
exports.createCustomerPrice = createCustomerPrice;
exports.batchCreateCustomerPrice = batchCreateCustomerPrice;
exports.deleteCustomerPrice = deleteCustomerPrice;
// ============ 区域管理模块 ============
exports.getRegionList = getRegionList;
exports.getRegionTree = getRegionTree;
exports.getRegionChildren = getRegionChildren;
exports.createRegion = createRegion;
exports.updateRegion = updateRegion;
exports.deleteRegion = deleteRegion;
// ============ 角色管理模块 ============
exports.getRoleList = getRoleList;
exports.getRoleDetail = getRoleDetail;
exports.createRole = createRole;
exports.updateRole = updateRole;
exports.deleteRole = deleteRole;
exports.getRolePermissions = getRolePermissions;
exports.setRolePermissions = setRolePermissions;
exports.getRoleOptions = getRoleOptions;
// ============ 用户管理模块 ============
exports.getUserList = getUserList;
exports.getUserDetail = getUserDetail;
exports.createUser = createUser;
exports.updateUser = updateUser;
exports.resetUserPassword = resetUserPassword;
exports.deleteUser = deleteUser;
exports.getUserRoles = getUserRoles;
exports.setUserRoles = setUserRoles;
exports.bindUserCompany = bindUserCompany;
// ============ 权限管理模块 ============
exports.getPermissionList = getPermissionList;
exports.getPermissionDetail = getPermissionDetail;
exports.createPermission = createPermission;
exports.updatePermission = updatePermission;
exports.deletePermission = deletePermission;
exports.getRolePermissionList = getRolePermissionList;
exports.setRolePermissionList = setRolePermissionList;
// ============ 工资管理模块 ============
exports.getSalaryConfigList = getSalaryConfigList;
exports.getSalaryConfigDetail = getSalaryConfigDetail;
exports.createSalaryConfig = createSalaryConfig;
exports.updateSalaryConfig = updateSalaryConfig;
exports.deleteSalaryConfig = deleteSalaryConfig;
exports.getSalaryRecordList = getSalaryRecordList;
exports.generateSalaryRecord = generateSalaryRecord;
exports.markSalaryPaid = markSalaryPaid;
const request_1 = require("../utils/request");
const env_1 = require("../config/env");
const AUTH_REQUEST_TIMEOUT = 30000;
// ============ 认证模块 ============
/**
 * 用户登录
 */
function login(username, password, tenantId) {
    return (0, request_1.post)('/api/auth/login', { username, password, tenantId }, { timeout: AUTH_REQUEST_TIMEOUT });
}
/**
 * 手机号登录
 */
function loginByPhone(phone, password) {
    return (0, request_1.post)('/api/auth/login', { phone, password }, { timeout: AUTH_REQUEST_TIMEOUT });
}
/**
 * 获取公司列表（供登录页选择）
 */
function getTenants(keyword) {
    return (0, request_1.get)('/api/auth/tenants', keyword ? { keyword } : {}, { timeout: AUTH_REQUEST_TIMEOUT });
}
/**
 * 获取当前用户信息
 */
function getCurrentUser() {
    return (0, request_1.get)('/api/auth/userinfo');
}
/**
 * 获取当前用户权限列表
 */
function getCurrentUserPermissions() {
    return (0, request_1.get)('/api/system/user/current/permissions');
}
// ============ 仓库模块 ============
/**
 * 获取所有仓库（下拉用）
 */
function getAllWarehouses() {
    return (0, request_1.get)('/api/warehouse/all');
}
/**
 * 分页查询仓库
 */
function getWarehouseList(params) {
    return (0, request_1.get)('/api/warehouse/list', params);
}
/**
 * 获取仓库详情
 */
function getWarehouseDetail(id) {
    return (0, request_1.get)(`/api/warehouse/${id}`);
}
/**
 * 获取客户详情（按 id）
 * 用途：销售退货详情页用 customerId 查 customerName
 */
function getCustomerDetail(id) {
    return (0, request_1.get)(`/api/customer/${id}`);
}
/**
 * 新增仓库
 */
function createWarehouse(data) {
    return (0, request_1.post)('/api/warehouse', data);
}
/**
 * 修改仓库
 */
function updateWarehouse(id, data) {
    return (0, request_1.put)(`/api/warehouse/${id}`, data);
}
/**
 * 删除仓库
 */
function deleteWarehouse(id) {
    return (0, request_1.del)(`/api/warehouse/${id}`);
}
// ============ 账户模块 ============
/**
 * 分页查询银行账户
 */
function getBankAccountList(params) {
    return (0, request_1.get)('/api/finance/bank-account/list', params);
}
/**
 * 获取银行账户详情
 */
function getBankAccountDetail(id) {
    return (0, request_1.get)(`/api/finance/bank-account/${id}`);
}
/**
 * 新增银行账户
 */
function createBankAccount(data) {
    return (0, request_1.post)('/api/finance/bank-account/create', data);
}
/**
 * 修改银行账户
 */
function updateBankAccount(id, data) {
    return (0, request_1.put)('/api/finance/bank-account/update', Object.assign({ id: id }, data));
}
/**
 * 设置银行账户状态
 */
function setBankAccountStatus(id, status) {
    return (0, request_1.put)('/api/finance/bank-account/status', { id: id, status: status });
}
// ============ 商品模块 ============
/**
 * 分页查询商品
 */
function getProductList(params) {
    return (0, request_1.get)('/api/product/list', params);
}
/**
 * 新增商品
 */
function createProduct(data) {
    return (0, request_1.post)('/api/product', data);
}
/**
 * 更新商品
 */
function updateProduct(id, data) {
    return (0, request_1.put)(`/api/product/${id}`, data);
}
/**
 * 删除商品
 */
function deleteProduct(id) {
    return (0, request_1.del)(`/api/product/${id}`);
}
/**
 * 获取商品分类树
 */
function getCategoryTree() {
    return (0, request_1.get)('/api/product/category/tree');
}
/**
 * 创建商品分类
 */
function createCategory(data) {
    return (0, request_1.post)('/api/product/category/create', data);
}
/**
 * 更新商品分类
 */
function updateCategory(id, data) {
    return (0, request_1.put)(`/api/product/category/${id}`, data);
}
/**
 * 删除商品分类
 */
function deleteCategory(id) {
    return (0, request_1.del)(`/api/product/category/${id}`);
}
// ============ 库存模块 ============
/**
 * 分页查询库存
 */
function getInventoryList(params) {
    return (0, request_1.get)('/api/inventory/list', params);
}
// ============ 供应商模块 ============
/**
 * 分页查询供应商
 */
function getSupplierList(params) {
    return (0, request_1.get)('/api/supplier/list', params);
}
/**
 * 新增供应商
 */
function createSupplier(data) {
    return (0, request_1.post)('/api/supplier', data);
}
/**
 * 更新供应商
 */
function updateSupplier(id, data) {
    return (0, request_1.put)(`/api/supplier/${id}`, data);
}
/**
 * 删除供应商
 */
function deleteSupplier(id) {
    return (0, request_1.del)(`/api/supplier/${id}`);
}
/**
 * 获取供应商详情
 */
function getSupplierDetail(id) {
    return (0, request_1.get)(`/api/supplier/${id}`);
}
// ============ 供应商价格模块 ============
/**
 * 获取供应商价格列表
 */
function getSupplierPriceList(params) {
    return (0, request_1.get)('/api/purchase/supplier-price/list', params);
}
/**
 * 获取供应商价格详情
 */
function getSupplierPriceDetail(id) {
    return (0, request_1.get)(`/api/purchase/supplier-price/${id}`);
}
/**
 * 创建供应商价格
 */
function createSupplierPrice(data) {
    return (0, request_1.post)('/api/purchase/supplier-price', data);
}
/**
 * 批量保存供应商价格
 */
function batchSaveSupplierPrice(data) {
    return (0, request_1.post)('/api/purchase/supplier-price/batch', data);
}
/**
 * 删除供应商价格
 */
function deleteSupplierPrice(id) {
    return (0, request_1.del)(`/api/purchase/supplier-price/${id}`);
}
// ============ 数据字典模块 ============
/**
 * 获取字典列表
 */
function getDictList(params) {
    return (0, request_1.get)('/api/system/dict/list', params);
}
/**
 * 获取字典详情
 */
function getDictDetail(id) {
    return (0, request_1.get)(`/api/system/dict/${id}`);
}
/**
 * 创建字典
 */
function createDict(data) {
    return (0, request_1.post)('/api/system/dict', data);
}
/**
 * 更新字典
 */
function updateDict(id, data) {
    return (0, request_1.put)(`/api/system/dict/${id}`, data);
}
/**
 * 删除字典
 */
function deleteDict(id) {
    return (0, request_1.del)(`/api/system/dict/${id}`);
}
/**
 * 获取字典项列表
 */
function getDictItems(dictId) {
    return (0, request_1.get)(`/api/system/dict/items/${dictId}`);
}
/**
 * 创建字典项
 */
function createDictItem(data) {
    return (0, request_1.post)('/api/system/dict/items', data);
}
/**
 * 更新字典项
 */
function updateDictItem(id, data) {
    return (0, request_1.put)(`/api/system/dict/items/${id}`, data);
}
/**
 * 删除字典项
 */
function deleteDictItem(id) {
    return (0, request_1.del)(`/api/system/dict/items/${id}`);
}
// ============ 公司管理模块 ============
/**
 * 获取公司列表（按租户）
 */
function getCompaniesByTenant(tenantId) {
    return (0, request_1.get)(`/api/admin/companies/by-tenant/${tenantId}`);
}
/**
 * 获取公司分页列表
 */
function getCompanyList(params) {
    return (0, request_1.get)('/api/admin/companies/page', params);
}
/**
 * 获取公司详情
 */
function getCompanyDetail(id) {
    return (0, request_1.get)(`/api/admin/companies/${id}`);
}
/**
 * 新增公司
 */
function createCompany(data) {
    return (0, request_1.post)('/api/admin/companies', data);
}
/**
 * 更新公司
 */
function updateCompany(id, data) {
    return (0, request_1.put)(`/api/admin/companies/${id}`, data);
}
/**
 * 删除公司
 */
function deleteCompany(id) {
    return (0, request_1.del)(`/api/admin/companies/${id}`);
}
// ============ 客户模块 ============
/**
 * 分页查询客户
 */
function getCustomerList(params) {
    return (0, request_1.get)('/api/customer/list', params);
}
/**
 * 新增客户
 */
function createCustomer(data) {
    return (0, request_1.post)('/api/customer', data);
}
/**
 * 更新客户
 */
function updateCustomer(id, data) {
    return (0, request_1.put)(`/api/customer/${id}`, data);
}
/**
 * 删除客户
 */
function deleteCustomer(id) {
    return (0, request_1.del)(`/api/customer/${id}`);
}
// ============ 客户分类模块 ============
/**
 * 获取客户分类列表
 */
/**
 * 客户分类列表（新版 /api/sales/customer-class）
 */
function getCustomerClassList(params) {
    return (0, request_1.get)('/api/sales/customer-class/list', params);
}
/**
 * 创建客户分类
 */
function createCustomerClass(data) {
    return (0, request_1.post)('/api/sales/customer-class', data);
}
/**
 * 更新客户分类
 */
function updateCustomerClass(id, data) {
    return (0, request_1.put)(`/api/sales/customer-class/${id}`, data);
}
/**
 * 删除客户分类
 */
function deleteCustomerClass(id) {
    return (0, request_1.del)(`/api/sales/customer-class/${id}`);
}
// ============ 采购订单模块 ============
/**
 * 分页查询采购订单
 */
function getPurchaseOrderList(params) {
    return (0, request_1.get)('/api/purchase/list', params);
}
/**
 * 获取采购订单详情
 */
function getPurchaseOrderDetail(id) {
    return (0, request_1.get)(`/api/purchase/order/${id}`);
}
/**
 * 获取采购订单明细
 */
function getPurchaseOrderItems(id) {
    return (0, request_1.get)(`/api/purchase/order/${id}/items`);
}
/**
 * 更新采购订单
 */
function updatePurchaseOrder(id, data) {
    return (0, request_1.put)(`/api/purchase/order/${id}`, data);
}
/**
 * 删除采购订单
 */
function deletePurchaseOrder(id) {
    return (0, request_1.del)(`/api/purchase/order/${id}`);
}
/**
 * 创建采购订单
 */
function createPurchaseOrder(data) {
    return (0, request_1.post)('/api/purchase/order', data);
}
/**
 * 提交采购订单
 */
function submitPurchaseOrder(id) {
    return (0, request_1.post)(`/api/purchase/order/${id}/submit`, {});
}
/**
 * 审批采购订单
 * 后端期望 @RequestParam(query string) 格式: ?action=APPROVE&warehouseId=&bankAccountId=&comment=
 */
function approvePurchaseOrder(id, data) {
    var params = [];
    if (data.action) params.push('action=' + encodeURIComponent(data.action));
    if (data.warehouseId) params.push('warehouseId=' + encodeURIComponent(data.warehouseId));
    if (data.bankAccountId) params.push('bankAccountId=' + encodeURIComponent(data.bankAccountId));
    if (data.comment) params.push('comment=' + encodeURIComponent(data.comment));
    var queryString = params.length > 0 ? '?' + params.join('&') : '';
    return (0, request_1.put)(`/api/purchase/order/${id}/approve` + queryString, {});
}
/**
 * 取消采购订单
 */
function cancelPurchaseOrder(id) {
    return (0, request_1.post)(`/api/purchase/order/${id}/cancel`, {});
}
// ============ 销售订单模块 ============
/**
 * 分页查询销售订单
 */
function getSalesOrderList(params) {
    return (0, request_1.get)('/api/sales/order/list', params);
}
/**
 * 创建销售订单
 */
function createSalesOrder(data) {
    return (0, request_1.post)('/api/sales/order', data);
}
/**
 * 获取商品SKU列表
 */
function getProductSkuList(params) {
    return (0, request_1.get)('/api/product/sku/list', params);
}
/**
 * 提交销售订单
 */
function submitSalesOrder(id) {
    return (0, request_1.post)(`/api/sales/order/${id}/submit`, {});
}
/**
 * 审批销售订单
 * 后端期望 @RequestParam(query string) 格式: ?action=APPROVE&warehouseId=&bankAccountId=
 */
function approveSalesOrder(id, data) {
    var params = [];
    if (data.action) params.push('action=' + encodeURIComponent(data.action));
    if (data.warehouseId) params.push('warehouseId=' + encodeURIComponent(data.warehouseId));
    if (data.bankAccountId) params.push('bankAccountId=' + encodeURIComponent(data.bankAccountId));
    if (data.comment) params.push('comment=' + encodeURIComponent(data.comment));
    var queryString = params.length > 0 ? '?' + params.join('&') : '';
    return (0, request_1.put)(`/api/sales/order/${id}/approve` + queryString, {});
}
/**
 * 获取销售订单详情
 */
function getSalesOrderDetail(id) {
    return (0, request_1.get)(`/api/sales/order/${id}`);
}
/**
 * 获取销售订单明细
 */
function getSalesOrderItems(id) {
    return (0, request_1.get)(`/api/sales/order/${id}/items`);
}
/**
 * 更新销售订单
 */
function updateSalesOrder(id, data) {
    return (0, request_1.put)(`/api/sales/order/${id}`, data);
}
/**
 * 删除销售订单
 */
function deleteSalesOrder(id) {
    return (0, request_1.del)(`/api/sales/order/${id}`);
}
/**
 * 取消销售订单
 */
function cancelSalesOrder(id) {
    return (0, request_1.post)(`/api/sales/order/${id}/cancel`, {});
}
// ============ 财务模块 ============
/**
 * 获取所有账户
 */
function getAllAccounts() {
    return (0, request_1.get)('/api/finance/bank-account/list', { page: 1, pageSize: 100 });
}

// ============ 应付单模块 ============
/**
 * 分页查询应付单
 */
function getPayableList(params) {
    return (0, request_1.get)('/api/finance/payable/list', params);
}
/**
 * 获取应付单详情
 */
function getPayableDetail(id) {
    return (0, request_1.get)(`/api/finance/payable/${id}`);
}
/**
 * 获取应付单统计汇总
 */
function getPayableSummary(params) {
    return (0, request_1.get)('/api/finance/payable/summary', params);
}
/**
 * 获取可付款的应付单列表
 */
function getUnpaidPayables() {
    return (0, request_1.get)('/api/finance/payable/unpaid');
}
/**
 * 创建应付单
 * body: { supplierId, accountId, amount, dueDate?, remark? }
 */
function createPayable(data) {
    return (0, request_1.post)('/api/finance/payable', data);
}
/**
 * 更新应付单
 */
function updatePayable(id, data) {
    return (0, request_1.put)(`/api/finance/payable/${id}`, data);
}
/**
 * 删除应付单
 */
function deletePayable(id) {
    return (0, request_1.del)(`/api/finance/payable/${id}`);
}

// ============ 应收单模块 ============
/**
 * 分页查询应收单
 */
function getReceivableList(params) {
    return (0, request_1.get)('/api/finance/receivable/list', params);
}
/**
 * 获取应收单详情
 */
function getReceivableDetail(id) {
    return (0, request_1.get)(`/api/finance/receivable/${id}`);
}
/**
 * 获取应收单统计汇总
 */
function getReceivableSummary(params) {
    return (0, request_1.get)('/api/finance/receivable/summary', params);
}
/**
 * 获取可收款的应收单列表
 */
function getUnreceivedReceivables() {
    return (0, request_1.get)('/api/finance/receivable/unreceived');
}
/**
 * 创建应收单
 * body: { customerId, accountId, amount, dueDate?, remark? }
 */
function createReceivable(data) {
    return (0, request_1.post)('/api/finance/receivable', data);
}
/**
 * 更新应收单
 */
function updateReceivable(id, data) {
    return (0, request_1.put)(`/api/finance/receivable/${id}`, data);
}
/**
 * 删除应收单
 */
function deleteReceivable(id) {
    return (0, request_1.del)(`/api/finance/receivable/${id}`);
}

// ============ 付款单模块（已删除）============
// 原 getPaymentList / getPaymentDetail / createPayment 函数（指向不存在的 /api/finance/payment/*）已删除，
// 请使用下面的 getPaymentOrderList / getPaymentOrderDetail / createPaymentOrder（指向 /api/finance/payment-order/*）

// ============ 收款单模块（已删除）============
// 原 getReceiptList / getReceiptDetail / createReceipt 函数（指向不存在的 /api/finance/receipt/*）已删除，
// 请使用下面的 getReceiptOrderList / getReceiptOrderDetail / createReceiptOrder（指向 /api/finance/receipt-order/*）

// ============ 内部转账模块 ============
/**
 * 分页查询内部转账
 */
function getTransferList(params) {
    return (0, request_1.get)('/api/finance/transfer/list', params);
}
/**
 * 获取内部转账详情
 */
function getTransferDetail(id) {
    return (0, request_1.get)(`/api/finance/transfer/${id}`);
}
/**
 * 创建内部转账（后端 POST /api/finance/transfer 内部会同时执行转账动作）
 * body: { fromAccountId, toAccountId, amount, fee?, remark? }
 */
function createTransfer(data) {
    return (0, request_1.post)('/api/finance/transfer', data);
}
/**
 * 完结转账单（PENDING → COMPLETED）
 */
function completeTransfer(id) {
    return (0, request_1.post)(`/api/finance/transfer/${id}/complete`);
}
/**
 * 取消转账单（PENDING/COMPLETED → CANCELLED）
 */
function cancelTransfer(id) {
    return (0, request_1.post)(`/api/finance/transfer/${id}/cancel`);
}

// ============ 入库单模块 ============
/**
 * 分页查询入库单
 */
function getStockInList(params) {
    return (0, request_1.get)('/api/inventory/stock-in/list', params);
}
/**
 * 获取入库单详情
 */
function getStockInDetail(id) {
    return (0, request_1.get)(`/api/inventory/stock-in/${id}`);
}
/**
 * 创建入库单
 */
function createStockIn(data) {
    return (0, request_1.post)('/api/inventory/stock-in', data);
}
/**
 * 提交入库单
 */
function submitStockIn(id) {
    return (0, request_1.put)(`/api/inventory/stock-in/${id}/submit`);
}
/**
 * 审批入库单
 */
function approveStockIn(id, approverId) {
    return (0, request_1.put)(`/api/inventory/stock-in/${id}/approve?approverId=${approverId}`);
}
/**
 * 驳回入库单
 */
function rejectStockIn(id) {
    return (0, request_1.put)(`/api/inventory/stock-in/${id}/reject`);
}

// ============ 出库单模块 ============
/**
 * 分页查询出库单
 */
function getStockOutList(params) {
    return (0, request_1.get)('/api/inventory/stock-out/list', params);
}
/**
 * 获取出库单详情
 */
function getStockOutDetail(id) {
    return (0, request_1.get)(`/api/inventory/stock-out/${id}`);
}
/**
 * 创建出库单
 */
function createStockOut(data) {
    return (0, request_1.post)('/api/inventory/stock-out', data);
}
/**
 * 提交出库单
 */
function submitStockOut(id) {
    return (0, request_1.put)(`/api/inventory/stock-out/${id}/submit`);
}
/**
 * 审批出库单
 */
function approveStockOut(id, approverId) {
    return (0, request_1.put)(`/api/inventory/stock-out/${id}/approve?approverId=${approverId}`);
}
/**
 * 驳回出库单
 */
function rejectStockOut(id) {
    return (0, request_1.put)(`/api/inventory/stock-out/${id}/reject`);
}
/**
 * 取消出库单
 */
function cancelStockOut(id) {
    return (0, request_1.put)(`/api/inventory/stock-out/${id}/cancel`);
}

// ============ 调拨单模块 ============
/**
 * 分页查询调拨单
 */
function getTransferOrderList(params) {
    return (0, request_1.get)('/api/inventory/stock-transfer-order/list', params);
}
/**
 * 获取调拨单详情
 */
function getTransferOrderDetail(id) {
    return (0, request_1.get)(`/api/inventory/stock-transfer-order/${id}`);
}
/**
 * 创建调拨单
 */
function createTransferOrder(data) {
    return (0, request_1.post)('/api/inventory/stock-transfer-order', data);
}
/**
 * 提交调拨单
 */
function submitTransferOrder(id) {
    return (0, request_1.put)(`/api/inventory/stock-transfer-order/${id}/submit`);
}
/**
 * 完成调拨单
 */
function completeTransferOrder(id, approverId) {
    return (0, request_1.put)(`/api/inventory/stock-transfer-order/${id}/complete?approverId=${approverId}`);
}
/**
 * 取消调拨单
 */
function cancelTransferOrder(id) {
    return (0, request_1.put)(`/api/inventory/stock-transfer-order/${id}/cancel`);
}

// ============ 报销单模块 ============
/**
 * 分页查询报销单
 */
function getExpenseList(params) {
    return (0, request_1.get)('/api/expense/reimbursement/list', params);
}
/**
 * 获取报销单详情
 */
function getExpenseDetail(id) {
    return (0, request_1.get)(`/api/expense/reimbursement/${id}`);
}
/**
 * 创建报销单
 */
function createExpense(data) {
    return (0, request_1.post)('/api/expense/reimbursement', data);
}
/**
 * 提交报销单
 */
function submitExpense(id) {
    return (0, request_1.post)(`/api/expense/reimbursement/${id}/submit`);
}
/**
 * 取消报销单
 */
function cancelExpense(id) {
    return (0, request_1.put)(`/api/expense/reimbursement/${id}/cancel`);
}

// ============ 请购单模块 ============
/**
 * 获取请购单列表
 */
function getProcurementRequestList(params) {
    return (0, request_1.get)('/api/purchase-requisitions/page', params);
}
/**
 * 获取请购单详情
 */
function getProcurementRequestDetail(id) {
    return (0, request_1.get)(`/api/purchase-requisitions/${id}`);
}
/**
 * 获取请购单明细
 */
function getProcurementRequestItems(id) {
    return (0, request_1.get)(`/api/purchase-requisitions/${id}/items`);
}
/**
 * 创建请购单
 */
function createProcurementRequest(data) {
    return (0, request_1.post)('/api/purchase-requisitions', data);
}
/**
 * 提交请购单
 */
function submitProcurementRequest(id) {
    return (0, request_1.put)(`/api/purchase-requisitions/${id}/submit`);
}
/**
 * 取消请购单
 */
function cancelProcurementRequest(id) {
    return (0, request_1.put)(`/api/purchase-requisitions/${id}/cancel`);
}
/**
 * 审批请购单
 */
function approveProcurementRequest(id, approverId) {
    return (0, request_1.put)(`/api/procurement-request/${id}/approve?approverId=${approverId}`);
}
/**
 * 驳回请购单
 */
function rejectProcurementRequest(id, reason) {
    return (0, request_1.put)(`/api/procurement-request/${id}/reject`, { reason });
}

// ============ 付款单模块(新) ============
/**
 * 分页查询付款单
 */
function getPaymentOrderList(params) {
    return (0, request_1.get)('/api/finance/payment-order/list', params);
}
/**
 * 获取付款单详情
 */
function getPaymentOrderDetail(id) {
    return (0, request_1.get)(`/api/finance/payment-order/${id}`);
}
/**
 * 创建付款单
 */
function createPaymentOrder(data) {
    return (0, request_1.post)('/api/finance/payment-order', data);
}
/**
 * 提交付款单审批
 */
function submitPaymentOrder(id, applicantId) {
    return (0, request_1.post)(`/api/finance/payment-order/${id}/submit?applicantId=${applicantId}`);
}
/**
 * 审批付款单
 */
function approvePaymentOrder(id, approverId, approved) {
    return (0, request_1.post)(`/api/finance/payment-order/${id}/approve?approverId=${approverId}&approved=${approved}`);
}
/**
 * 执行付款
 */
function payPaymentOrder(id) {
    return (0, request_1.post)(`/api/finance/payment-order/${id}/pay`);
}
/**
 * 取消付款单
 */
function cancelPaymentOrder(id) {
    return (0, request_1.post)(`/api/finance/payment-order/${id}/cancel`);
}
/**
 * 删除付款单
 */
function deletePaymentOrder(id) {
    return (0, request_1.del)(`/api/finance/payment-order/${id}`);
}

// ============ 收款单模块(新) ============
/**
 * 分页查询收款单
 */
function getReceiptOrderList(params) {
    return (0, request_1.get)('/api/finance/receipt-order/list', params);
}
/**
 * 获取收款单详情
 */
function getReceiptOrderDetail(id) {
    return (0, request_1.get)(`/api/finance/receipt-order/${id}`);
}
/**
 * 创建收款单
 */
function createReceiptOrder(data) {
    return (0, request_1.post)('/api/finance/receipt-order', data);
}
/**
 * 提交收款单审批
 */
function submitReceiptOrder(id, applicantId) {
    return (0, request_1.post)(`/api/finance/receipt-order/${id}/submit?applicantId=${applicantId}`);
}
/**
 * 审批收款单
 */
function approveReceiptOrder(id, approverId, approved) {
    return (0, request_1.post)(`/api/finance/receipt-order/${id}/approve?approverId=${approverId}&approved=${approved}`);
}
/**
 * 执行收款
 */
function receiveReceiptOrder(id) {
    return (0, request_1.post)(`/api/finance/receipt-order/${id}/receive`);
}
/**
 * 取消收款单
 */
function cancelReceiptOrder(id) {
    return (0, request_1.post)(`/api/finance/receipt-order/${id}/cancel`);
}
/**
 * 删除收款单
 */
function deleteReceiptOrder(id) {
    return (0, request_1.del)(`/api/finance/receipt-order/${id}`);
}

// ============ 审批中心（新引擎） ============
/**
 * 当前用户待办审批（新审批引擎）
 */
function getApprovalPending(params) {
    return (0, request_1.get)('/api/approval-node-instance/pending', params);
}
/**
 * 当前用户已办审批（新审批引擎）
 */
function getApprovalDone(params) {
    return (0, request_1.get)('/api/approval-node-instance/done', params);
}
/**
 * 按审批实例查询节点链
 */
function getApprovalNodesByInstance(instanceId) {
    return (0, request_1.get)('/api/approval-node-instance/by-instance', { instanceId: instanceId });
}
/**
 * 按业务单据查询最新审批实例 + 节点链
 */
function getApprovalDetailByBiz(bizType, bizId) {
    return (0, request_1.get)('/api/approval-node-instance/by-biz', { bizType: bizType, bizId: bizId });
}
/**
 * 审批通过当前节点
 */
function approveApprovalNode(data) {
    return (0, request_1.post)('/api/approval-node-instance/approve', data);
}
/**
 * 审批拒绝当前节点
 */
function rejectApprovalNode(data) {
    return (0, request_1.post)('/api/approval-node-instance/reject', data);
}
/**
 * 收回审批实例
 */
function withdrawApprovalInstance(data) {
    return (0, request_1.post)('/api/approval-node-instance/withdraw', data);
}
/**
 * 获取单据是否可收回
 */
function getRecallAvailability(bizType, bizId) {
    return (0, request_1.get)('/api/approval-node-instance/recall-availability', { bizType: bizType, bizId: bizId });
}

// ============ 审批中心（兼容旧调用） ============
/**
 * 待我审批（兼容旧调用，内部转新引擎）
 */
function getPendingApprovals(params) {
    return getApprovalPending(params);
}
/**
 * 我已审批（兼容旧调用，内部转新引擎）
 */
function getApprovedApprovals(params) {
    return getApprovalDone(params);
}
// ============ 审批流程模块 ============
/**
 * 获取单据审批历史
 */
function getProcessHistory(bizType, bizId) {
    return (0, request_1.get)(`/api/process/history/${bizType}/${bizId}`);
}
/**
 * 获取当前审批节点
 */
function getCurrentTask(bizType, bizId) {
    return (0, request_1.get)(`/api/process/current/${bizType}/${bizId}`);
}
/**
 * 发送审批提醒
 */
function sendApprovalReminder(taskId) {
    return (0, request_1.post)('/api/process/reminder', { taskId: taskId });
}
/**
 * 提交审批（启动流程）
 */
function submitForApproval(bizType, bizId, processKey) {
    return (0, request_1.post)('/api/process/submit', {
        bizType: bizType,
        bizId: bizId,
        processKey: processKey
    });
}
// ============ 仪表盘/首页统计 ============
/**
 * 获取首页统计数据
 */
function getDashboardStats() {
    return (0, request_1.get)('/api/dashboard/stats');
}
// ============ 统一订单模块 ============
/**
 * 获取当前用户的所有订单（采购 + 销售 + 入库 + 出库 + 调拨 + 收款 + 付款 + 报销）
 */
function getMyOrders(params) {
    return (0, request_1.get)('/api/orders/my', params);
}
// ============ 报表模块 ============
/**
 * 库存报表
 */
function getInventoryReport(params) {
    return (0, request_1.get)('/api/report/inventory', params || {});
}
/**
 * 库存趋势
 */
function getInventoryTrend(params) {
    return (0, request_1.get)('/api/report/inventory-trend', params || {});
}
/**
 * 采销趋势
 */
function getPurchaseSalesTrend(params) {
    return (0, request_1.get)('/api/report/purchase-sales-trend', params || {});
}
/**
 * 总体概览
 */
function getReportSummary() {
    return (0, request_1.get)('/api/report/summary');
}
/**
 * 采购报表
 */
function getPurchaseReport(params) {
    return (0, request_1.get)('/api/report/purchase', params || {});
}
/**
 * 销售报表
 */
function getSalesReport(params) {
    return (0, request_1.get)('/api/report/sales', params || {});
}
/**
 * 财务报表
 */
function getFinanceReport() {
    return (0, request_1.get)('/api/report/finance');
}
// ============ 文件上传 ============
/**
 * 上传商品图片
 */
function uploadImage(filePath, bizType = 'PRODUCT', bizId) {
    let app = null;
    try {
        app = getApp({ allowDefault: true });
    }
    catch (e) {
        app = null;
    }
    const token = app?.globalData?.token || wx.getStorageSync('token');
    const baseUrl = app?.globalData?.baseUrl || env_1.BASE_URL;
    const formData = { bizType: String(bizType || 'PRODUCT') };
    const normalizedBizId = Number(bizId);
    if (Number.isFinite(normalizedBizId) && normalizedBizId > 0) {
        formData.bizId = String(normalizedBizId);
    }
    return new Promise((resolve, reject) => {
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
                }
                else if (data.message && data.message.includes('Maximum upload size')) {
                    reject(new Error('图片太大了，请选择更小的图片'));
                }
                else {
                    reject(new Error(data.message));
                }
            },
            fail: reject,
        });
    });
}
// ============ 销售退货模块 ============
/**
 * 分页查询销售退货单
 */
/**
 * Upload a file selected from the AI assistant panel.
 */
function uploadAiAssistantFile(filePath, fileName) {
    return uploadImage(filePath, 'AI_ASSISTANT').then((result) => ({
        ...result,
        fileName: result.fileName || fileName || '',
    }));
}
function getSalesReturnList(params) {
    return (0, request_1.get)('/api/sales-return/list', params);
}
/**
 * 获取销售退货单详情
 */
function getSalesReturnDetail(id) {
    return (0, request_1.get)(`/api/sales-return/${id}`);
}
/**
 * 获取销售退货单明细
 */
function getSalesReturnItems(id) {
    return (0, request_1.get)(`/api/sales-return/${id}/items`);
}
/**
 * 创建销售退货单（DRAFT）
 * 入参对齐后端 SalesReturnCreateRequest
 */
function createSalesReturn(data) {
    return (0, request_1.post)('/api/sales-return', data);
}
/**
 * 更新销售退货单（仅 DRAFT）
 */
function updateSalesReturn(id, data) {
    return (0, request_1.put)(`/api/sales-return/${id}`, data);
}
/**
 * 删除销售退货单（仅 DRAFT）
 */
function deleteSalesReturn(id) {
    return (0, request_1.del)(`/api/sales-return/${id}`);
}
/**
 * 提交销售退货单进入审批
 */
function submitSalesReturn(id) {
    return (0, request_1.post)(`/api/sales-return/${id}/submit`, {});
}
/**
 * 取消销售退货单
 */
function cancelSalesReturn(id) {
    return (0, request_1.post)(`/api/sales-return/${id}/cancel`, {});
}
/**
 * 审批销售退货单
 */
function approveSalesReturn(id, data) {
    const params = [];
    if (data.action)
        params.push('action=' + encodeURIComponent(data.action));
    if (data.rejectReason)
        params.push('rejectReason=' + encodeURIComponent(data.rejectReason));
    const queryString = params.length > 0 ? '?' + params.join('&') : '';
    return (0, request_1.put)(`/api/sales-return/${id}/approve${queryString}`, {});
}
/**
 * 获取可退货的销售订单
 */
function getReturnableSalesOrders(params) {
    return (0, request_1.get)('/api/sales/order/returnable', params);
}
/**
 * 获取销售订单的可退货明细
 */
function getReturnableSalesItems(salesOrderId) {
    return (0, request_1.get)(`/api/sales/order/${salesOrderId}/returnable-items`);
}
// ============ 客户价格模块 ============
function getCustomerPriceList(params) {
    return (0, request_1.get)('/api/sales/customer-price/list', params);
}
function getCustomerPriceByClass(classId) {
    return (0, request_1.get)(`/api/sales/customer-price/by-class/${classId}`);
}
function createCustomerPrice(data) {
    return (0, request_1.post)('/api/sales/customer-price', data);
}
function batchCreateCustomerPrice(data) {
    return (0, request_1.post)('/api/sales/customer-price/batch', data);
}
function deleteCustomerPrice(id) {
    return (0, request_1.del)(`/api/sales/customer-price/${id}`);
}
// ============ 区域管理模块 ============
function getRegionList(params) {
    return (0, request_1.get)('/api/system/region/list', params);
}
function getRegionTree() {
    return (0, request_1.get)('/api/system/region/tree');
}
function getRegionChildren(parentId) {
    return (0, request_1.get)(`/api/system/region/children/${parentId}`);
}
function createRegion(data) {
    return (0, request_1.post)('/api/system/region', data);
}
function updateRegion(data) {
    return (0, request_1.put)('/api/system/region', data);
}
function deleteRegion(id) {
    return (0, request_1.del)(`/api/system/region/${id}`);
}
// ============ 角色管理模块 ============
function getRoleList(params) {
    return (0, request_1.get)('/api/system/role/list', params);
}
function getRoleDetail(id) {
    return (0, request_1.get)(`/api/system/role/${id}`);
}
function createRole(data) {
    return (0, request_1.post)('/api/system/role', data);
}
function updateRole(id, data) {
    return (0, request_1.put)(`/api/system/role/${id}`, data);
}
function deleteRole(id) {
    return (0, request_1.del)(`/api/system/role/${id}`);
}
function getRolePermissions(roleId) {
    return (0, request_1.get)(`/api/system/role/permissions/${roleId}`);
}
function setRolePermissions(roleId, permissionIds) {
    return (0, request_1.post)(`/api/system/role/permissions/${roleId}`, permissionIds);
}
function getRoleOptions() {
    return (0, request_1.get)('/api/system/role/role-options');
}
// ============ 用户管理模块 ============
function getUserList(params) {
    return (0, request_1.get)('/api/system/user/list', params);
}
function getUserDetail(id) {
    return (0, request_1.get)(`/api/system/user/${id}`);
}
function createUser(data) {
    return (0, request_1.post)('/api/system/user', data);
}
function updateUser(id, data) {
    return (0, request_1.put)(`/api/system/user/${id}`, data);
}
function resetUserPassword(id, password) {
    return (0, request_1.post)(`/api/system/user/${id}/reset-password`, { password });
}
function deleteUser(id) {
    return (0, request_1.del)(`/api/system/user/${id}`);
}
function getUserRoles(userId) {
    return (0, request_1.get)(`/api/system/user/roles/${userId}`);
}
function setUserRoles(userId, roleIds) {
    return (0, request_1.post)(`/api/system/user/roles?userId=${userId}`, roleIds);
}
function bindUserCompany(data) {
    return (0, request_1.put)('/api/system/user/bind-company', data);
}
// ============ 权限管理模块 ============
function getPermissionList(params) {
    return (0, request_1.get)('/api/system/permission/list', params);
}
function getPermissionDetail(id) {
    return (0, request_1.get)(`/api/system/permission/${id}`);
}
function createPermission(data) {
    return (0, request_1.post)('/api/system/permission', data);
}
function updatePermission(id, data) {
    return (0, request_1.put)(`/api/system/permission/${id}`, data);
}
function deletePermission(id) {
    return (0, request_1.del)(`/api/system/permission/${id}`);
}
function getRolePermissionList(roleId) {
    return (0, request_1.get)(`/api/system/permission/role-permissions/${roleId}`);
}
function setRolePermissionList(roleId, permissionIds) {
    return (0, request_1.post)(`/api/system/permission/role-permissions/${roleId}`, permissionIds);
}
// ============ 工资管理模块 ============
function getSalaryConfigList(params) {
    return (0, request_1.get)('/api/salary/config/list', params);
}
function getSalaryConfigDetail(id) {
    return (0, request_1.get)(`/api/salary/config/${id}`);
}
function createSalaryConfig(data) {
    return (0, request_1.post)('/api/salary/config/create', data);
}
function updateSalaryConfig(data) {
    return (0, request_1.put)('/api/salary/config/update', data);
}
function deleteSalaryConfig(id) {
    return (0, request_1.del)(`/api/salary/config/${id}`);
}
function getSalaryRecordList(params) {
    return (0, request_1.get)('/api/salary/record/list', params);
}
function generateSalaryRecord(data) {
    return (0, request_1.post)('/api/salary/record/generate', data);
}
function markSalaryPaid(id) {
    return (0, request_1.post)(`/api/salary/record/${id}/paid`);
}
