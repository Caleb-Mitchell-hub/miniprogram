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
exports.getAllWarehouses = getAllWarehouses;
exports.getProductList = getProductList;
exports.createProduct = createProduct;
exports.updateProduct = updateProduct;
exports.deleteProduct = deleteProduct;
exports.getCategoryTree = getCategoryTree;
exports.getInventoryList = getInventoryList;
exports.getSupplierList = getSupplierList;
exports.createSupplier = createSupplier;
exports.getCustomerList = getCustomerList;
exports.createCustomer = createCustomer;
exports.getPurchaseOrderList = getPurchaseOrderList;
exports.createPurchaseOrder = createPurchaseOrder;
exports.submitPurchaseOrder = submitPurchaseOrder;
exports.approvePurchaseOrder = approvePurchaseOrder;
exports.cancelPurchaseOrder = cancelPurchaseOrder;
exports.getSalesOrderList = getSalesOrderList;
exports.createSalesOrder = createSalesOrder;
exports.submitSalesOrder = submitSalesOrder;
exports.approveSalesOrder = approveSalesOrder;
exports.getAllAccounts = getAllAccounts;
exports.getPayableList = getPayableList;
exports.getPayableDetail = getPayableDetail;
exports.getUnpaidPayables = getUnpaidPayables;
exports.getReceiptList = getReceiptList;
exports.getReceiptDetail = getReceiptDetail;
exports.getUnreceivedReceivables = getUnreceivedReceivables;
exports.createPayment = createPayment;
exports.getPaymentList = getPaymentList;
exports.getPaymentDetail = getPaymentDetail;
exports.createReceipt = createReceipt;
exports.getReceivableList = getReceivableList;
exports.getReceivableDetail = getReceivableDetail;
exports.getPendingApprovals = getPendingApprovals;
exports.getApprovedApprovals = getApprovedApprovals;
exports.getInventoryReport = getInventoryReport;
exports.getPurchaseReport = getPurchaseReport;
exports.getSalesReport = getSalesReport;
exports.getFinanceReport = getFinanceReport;
exports.uploadImage = uploadImage;
const request_1 = require("../utils/request");
// ============ 认证模块 ============
/**
 * 用户登录
 */
function login(username, password, tenantId) {
    return (0, request_1.post)('/api/auth/login', { username, password, tenantId });
}
/**
 * 手机号登录
 */
function loginByPhone(phone, password) {
    return (0, request_1.post)('/api/auth/login/phone', { phone, password });
}
/**
 * 获取公司列表（供登录页选择）
 */
function getTenants(keyword) {
    return (0, request_1.get)('/api/auth/tenants', keyword ? { keyword } : {});
}
/**
 * 获取当前用户信息
 */
function getCurrentUser() {
    return (0, request_1.get)('/api/auth/userinfo');
}
// ============ 仓库模块 ============
/**
 * 获取所有仓库（下拉用）
 */
function getAllWarehouses() {
    return (0, request_1.get)('/api/warehouse/all');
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
// ============ 采购订单模块 ============
/**
 * 分页查询采购订单
 */
function getPurchaseOrderList(params) {
    return (0, request_1.get)('/api/purchase-orders/page', params);
}
/**
 * 创建采购订单
 */
function createPurchaseOrder(data) {
    return (0, request_1.post)('/api/purchase-orders', data);
}
/**
 * 提交采购订单
 */
function submitPurchaseOrder(id) {
    return (0, request_1.post)(`/api/purchase-orders/${id}/submit`, {});
}
/**
 * 审批采购订单
 */
function approvePurchaseOrder(id, data) {
    return (0, request_1.put)(`/api/purchase-orders/${id}/approve`, data);
}
/**
 * 取消采购订单
 */
function cancelPurchaseOrder(id) {
    return (0, request_1.post)(`/api/purchase-orders/${id}/cancel`, {});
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
 * 提交销售订单
 */
function submitSalesOrder(id) {
    return (0, request_1.post)(`/api/sales/order/${id}/submit`, {});
}
/**
 * 审批销售订单
 */
function approveSalesOrder(id, data) {
    return (0, request_1.put)(`/api/sales/order/${id}/approve`, data);
}
// ============ 财务模块 ============
/**
 * 获取所有账户
 */
function getAllAccounts() {
    return (0, request_1.get)('/api/finance/bank-account/list', {});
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
 * 获取可付款的应付单列表
 */
function getUnpaidPayables() {
    return (0, request_1.get)('/api/finance/payable/unpaid');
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
 * 获取可收款的应收单列表
 */
function getUnreceivedReceivables() {
    return (0, request_1.get)('/api/finance/receivable/unreceived');
}

// ============ 付款单模块 ============
/**
 * 分页查询付款单
 */
function getPaymentList(params) {
    return (0, request_1.get)('/api/finance/payment/list', params);
}
/**
 * 获取付款单详情
 */
function getPaymentDetail(id) {
    return (0, request_1.get)(`/api/finance/payment/${id}`);
}
/**
 * 创建付款单
 */
function createPayment(data) {
    return (0, request_1.post)('/api/finance/payment', data);
}

// ============ 收款单模块 ============
/**
 * 分页查询收款单
 */
function getReceiptList(params) {
    return (0, request_1.get)('/api/finance/receipt/list', params);
}
/**
 * 获取收款单详情
 */
function getReceiptDetail(id) {
    return (0, request_1.get)(`/api/finance/receipt/${id}`);
}
/**
 * 创建收款单
 */
function createReceipt(data) {
    return (0, request_1.post)('/api/finance/receipt', data);
}
// ============ 审批中心 ============
/**
 * 待我审批
 */
function getPendingApprovals(params) {
    return (0, request_1.get)('/api/approval/pending', params);
}
/**
 * 我已审批
 */
function getApprovedApprovals(params) {
    return (0, request_1.get)('/api/approval/done', params);
}
// ============ 报表模块 ============
/**
 * 库存报表
 */
function getInventoryReport() {
    return (0, request_1.get)('/api/report/inventory');
}
/**
 * 采购报表
 */
function getPurchaseReport() {
    return (0, request_1.get)('/api/report/purchase');
}
/**
 * 销售报表
 */
function getSalesReport() {
    return (0, request_1.get)('/api/report/sales');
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
    const app = getApp();
    const token = app?.globalData?.token;
    return new Promise((resolve, reject) => {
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
                }
                else {
                    reject(new Error(data.message));
                }
            },
            fail: reject,
        });
    });
}
