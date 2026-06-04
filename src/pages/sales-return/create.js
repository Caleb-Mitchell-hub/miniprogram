/**
 * 申请销售退货页
 * 入口：
 *   1. 业务中心 → 销售退货 → 选择销售订单
 *   2. 销售订单详情（APPROVED 状态）→ 申请退货（带 salesOrderId 参数）
 */
const {
  getReturnableSalesItems,
  getReturnableSalesOrders,
  createSalesReturn,
  submitSalesReturn,
  getAllWarehouses,
} = require('../../services/api');

Page({
    data: {
        salesOrderId: null,
        // 基本信息
        currentUser: '',
        currentDate: '',
        // 表单
        form: {
            salesOrderNo: '',
            customerName: '',
            warehouseId: null,
            warehouseName: '',
            returnDate: '',
            returnReason: '',
            returnDescription: '',
        },
        // 仓库
        warehouses: [],
        warehouseIndex: 0,
        // 可退货销售订单
        returnableOrders: [],
        // 退货明细
        items: [],
        // 总金额
        totalAmount: '0.00',
        submitting: false,
    },

    onLoad(options) {
        const app = getApp();
        const userInfo = app.globalData.userInfo;
        this.setData({
            currentUser: (userInfo && (userInfo.realName || userInfo.username)) || '未知',
            currentDate: new Date().toISOString().split('T')[0],
            'form.returnDate': new Date().toISOString().split('T')[0],
        });

        // 加载仓库 + 可退货销售订单
        this.loadWarehouses();
        this.loadReturnableSalesOrders();

        // 入口 2：来自销售订单详情
        if (options.salesOrderId) {
            this.setData({ salesOrderId: Number(options.salesOrderId) });
            this.loadSalesOrderInfo(Number(options.salesOrderId));
        }
    },

    loadWarehouses() {
        getAllWarehouses().then((res) => {
            const list = Array.isArray(res) ? res : (res.records || []);
            this.setData({ warehouses: list });
        }).catch((err) => {
            console.error('加载仓库失败', err);
        });
    },

    loadReturnableSalesOrders() {
        getReturnableSalesOrders({ page: 1, pageSize: 50 }).then((res) => {
            const list = (res && res.records) ? res.records : (Array.isArray(res) ? res : []);
            this.setData({ returnableOrders: list });
        }).catch((err) => {
            console.error('加载可退货销售订单失败', err);
        });
    },

    onPickSalesOrder() {
        const { returnableOrders } = this.data;
        if (!returnableOrders.length) {
            wx.showToast({ title: '暂无可退货销售订单', icon: 'none' });
            return;
        }
        const itemList = returnableOrders.map((o) => `${o.orderNo}  ¥${o.totalAmount || 0}`);
        wx.showActionSheet({
            itemList,
            success: (res) => {
                const order = returnableOrders[res.tapIndex];
                this.setData({ salesOrderId: order.id });
                this.loadSalesOrderInfo(order.id);
            },
        });
    },

    loadSalesOrderInfo(salesOrderId) {
        wx.showLoading({ title: '加载中...' });
        getReturnableSalesItems(salesOrderId).then((res) => {
            wx.hideLoading();
            const items = ((res && res.items) || []).map((it) => ({
                ...it,
                quantity: 0,
            }));
            this.setData({
                'form.salesOrderNo': (res && res.salesOrderNo) || '',
                'form.customerName': (res && res.customerName) || '',
                items,
                totalAmount: '0.00',
            });
        }).catch((err) => {
            wx.hideLoading();
            console.error('加载销售订单失败', err);
            wx.showToast({ title: (err && err.message) || '加载失败', icon: 'none' });
        });
    },

    onWarehouseChange(e) {
        const index = e.detail.value;
        const { warehouses } = this.data;
        const warehouse = warehouses[index];
        if (!warehouse) return;
        this.setData({
            warehouseIndex: index,
            'form.warehouseId': warehouse.id,
            'form.warehouseName': warehouse.warehouseName,
        });
    },

    onPickDate() {
        // 简化：使用 picker 弹日期
        // 实际可用 van-picker 或自定义组件
        const that = this;
        wx.showModal({
            title: '选择退货日期',
            content: '当前使用今日日期。如需调整，请使用更完善的日期选择器。',
            confirmText: '使用今日',
            cancelText: '取消',
            success: (res) => {
                if (res.confirm) {
                    that.setData({ 'form.returnDate': new Date().toISOString().split('T')[0] });
                }
            },
        });
    },

    onReasonInput(e) {
        this.setData({ 'form.returnReason': e.detail.value });
    },

    onDescriptionInput(e) {
        this.setData({ 'form.returnDescription': e.detail.value });
    },

    onQtyInput(e) {
        const skuId = e.currentTarget.dataset.skuId;
        const val = e.detail.value;
        const items = this.data.items.map((it) => {
            if (it.skuId === skuId) {
                let qty = parseFloat(val) || 0;
                if (qty < 0) qty = 0;
                if (qty > it.availableQuantity) qty = it.availableQuantity;
                return Object.assign({}, it, { quantity: qty });
            }
            return it;
        });
        this.recalcTotal(items);
    },

    recalcTotal(items) {
        const total = items.reduce((sum, it) => sum + (it.quantity || 0) * (it.unitPrice || 0), 0);
        this.setData({
            items,
            totalAmount: total.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        });
    },

    validate() {
        const f = this.data.form;
        if (!this.data.salesOrderId) return '请先选择销售订单';
        if (!f.warehouseId) return '请选择退货仓库';
        if (!f.returnDate) return '请选择退货日期';
        const validItems = this.data.items.filter((it) => it.quantity > 0);
        if (validItems.length === 0) return '请至少选择一件退货商品';
        return null;
    },

    buildPayload() {
        return {
            salesOrderId: this.data.salesOrderId,
            warehouseId: this.data.form.warehouseId,
            returnDate: this.data.form.returnDate,
            returnReason: this.data.form.returnReason,
            returnDescription: this.data.form.returnDescription,
            items: this.data.items
                .filter((it) => it.quantity > 0)
                .map((it) => ({
                    skuId: it.skuId,
                    quantity: it.quantity,
                    unitPrice: it.unitPrice,
                })),
        };
    },

    doSave(submitAfterSave) {
        const err = this.validate();
        if (err) {
            wx.showToast({ title: err, icon: 'none' });
            return;
        }
        this.setData({ submitting: true });
        wx.showLoading({ title: '保存中...' });
        createSalesReturn(this.buildPayload()).then((res) => {
            const id = (res && res.id) || res;
            if (submitAfterSave) {
                return submitSalesReturn(id).then(() => id);
            }
            return id;
        }).then((id) => {
            wx.hideLoading();
            wx.showToast({ title: submitAfterSave ? '提交成功' : '保存成功', icon: 'success' });
            // 通知列表页刷新
            const pages = getCurrentPages();
            if (pages.length > 1) {
                const prevPage = pages[pages.length - 2];
                if (prevPage) prevPage.setData({ needRefresh: true });
            }
            setTimeout(() => {
                wx.redirectTo({ url: '/pages/sales-return/detail?id=' + id });
            }, 800);
        }).catch((err) => {
            wx.hideLoading();
            this.setData({ submitting: false });
            console.error('保存失败', err);
            wx.showToast({ title: err.message || '保存失败', icon: 'none' });
        });
    },

    onSaveDraft() {
        if (this.data.submitting) return;
        this.doSave(false);
    },

    onSubmit() {
        if (this.data.submitting) return;
        this.doSave(true);
    },
});
