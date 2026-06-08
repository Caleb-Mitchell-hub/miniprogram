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
  updateSalesReturn,
  submitSalesReturn,
  getSalesReturnDetail,
  getSalesReturnItems,
  getAllWarehouses,
} = require('../../../services/api');

Page({
    data: {
        // 编辑模式：returnId 非空即为「编辑草稿」
        returnId: null,
        editing: false,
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

        // 入口 2：编辑草稿（来自详情页的「编辑」按钮）
        if (options.returnId) {
            wx.setNavigationBarTitle({ title: '编辑退货单' });
            this.setData({
                returnId: Number(options.returnId),
                editing: true,
                salesOrderId: options.salesOrderId ? Number(options.salesOrderId) : null,
            });
            this.loadDraft(Number(options.returnId));
            return;
        }

        // 入口 1：来自销售订单详情（已选好销售单）
        if (options.salesOrderId) {
            this.setData({ salesOrderId: Number(options.salesOrderId) });
            this.loadSalesOrderInfo(Number(options.salesOrderId));
        }
    },

    loadWarehouses() {
        getAllWarehouses().then((res) => {
            const list = Array.isArray(res) ? res : (res.records || []);
            this.setData({ warehouses: list });
            if (!list.length) {
                wx.showToast({ title: '暂无启用状态的退货仓库，请先在PC端仓库管理中启用', icon: 'none', duration: 2500 });
            }
        }).catch((err) => {
            console.error('加载仓库失败', err);
            wx.showToast({ title: '加载仓库失败：' + (err.message || '网络错误'), icon: 'none', duration: 2500 });
        });
    },

    loadReturnableSalesOrders() {
        getReturnableSalesOrders({ page: 1, pageSize: 50 }).then((res) => {
            const rawList = (res && res.records) ? res.records : (Array.isArray(res) ? res : []);
            const list = rawList.map((item, index) => ({
                ...item,
                id: item.id || item.salesOrderId || item.orderId || null,
                orderNo: item.orderNo || item.salesOrderNo || item.bizNo || `销售订单${index + 1}`,
                totalAmount: item.totalAmount != null ? item.totalAmount : (item.amount || 0),
            })).filter((item) => item.id);
            this.setData({ returnableOrders: list });
            if (!list.length) {
                if (rawList.length) {
                    console.warn('可退货销售订单原始数据存在，但缺少可用 id：', rawList);
                    wx.showToast({ title: '销售订单数据异常，请联系管理员排查', icon: 'none', duration: 2500 });
                    return;
                }
                console.warn('可退货销售订单为空：当前租户下没有已审批的销售订单');
            }
        }).catch((err) => {
            console.error('加载可退货销售订单失败', err);
            wx.showToast({ title: '加载销售订单失败：' + (err.message || '网络错误'), icon: 'none', duration: 2500 });
        });
    },

    /**
     * 加载草稿退货单（编辑模式）
     */
    loadDraft(returnId) {
        wx.showLoading({ title: '加载中...' });
        Promise.all([
            getSalesReturnDetail(returnId),
            getSalesReturnItems(returnId)
        ]).then(([detail, items]) => {
            const order = (detail && detail.order) ? detail.order : (detail || {});
            const itemList = Array.isArray(items) ? items : (items.records || items.items || []);
            const newItems = itemList.map((it) => ({
                ...it,
                availableQuantity: it.quantity, // 编辑时把 availableQuantity 设为当前数量
                quantity: it.quantity || 0
            }));
            this.setData({
                salesOrderId: order.salesOrderId || this.data.salesOrderId,
                'form.salesOrderNo': order.salesOrderNo || '',
                'form.customerName': order.customerName || '',
                'form.warehouseId': order.warehouseId || null,
                'form.warehouseName': order.warehouseName || '',
                'form.returnDate': order.returnDate || new Date().toISOString().split('T')[0],
                'form.returnReason': order.returnReason || '',
                'form.returnDescription': order.returnDescription || '',
                items: newItems,
                totalAmount: order.totalAmount
                    ? Number(order.totalAmount).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                    : '0.00',
            });
            wx.hideLoading();
        }).catch((err) => {
            wx.hideLoading();
            console.error('加载草稿失败', err);
            wx.showToast({ title: '加载草稿失败：' + (err.message || '网络错误'), icon: 'none', duration: 2500 });
        });
    },

    onPickSalesOrder() {
        // 编辑模式下不允许改原销售单
        if (this.data.editing) return;
        const { returnableOrders } = this.data;
        if (!returnableOrders.length) {
            wx.showToast({ title: '暂无可退货销售订单（需在PC端审批通过）', icon: 'none', duration: 2500 });
            return;
        }
        const itemList = returnableOrders.map((o, index) => {
            const orderNo = o.orderNo || o.salesOrderNo || o.bizNo || `销售订单${index + 1}`;
            const amount = Number(o.totalAmount || o.amount || 0);
            return `${orderNo}  ¥${amount}`;
        });
        wx.showActionSheet({
            itemList,
            success: (res) => {
                const order = returnableOrders[res.tapIndex];
                if (!order || !order.id) {
                    wx.showToast({ title: '销售订单数据异常，请重新进入页面', icon: 'none', duration: 2500 });
                    return;
                }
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

    onPickWarehouse() {
        const { warehouses } = this.data;
        if (!warehouses.length) {
            wx.showToast({ title: '暂无启用状态的退货仓库', icon: 'none', duration: 2500 });
            return;
        }
        const itemList = warehouses.map((w) => w.warehouseName);
        wx.showActionSheet({
            itemList,
            success: (res) => {
                const warehouse = warehouses[res.tapIndex];
                this.setData({
                    warehouseIndex: res.tapIndex,
                    'form.warehouseId': warehouse.id,
                    'form.warehouseName': warehouse.warehouseName,
                });
            },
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
        const payload = this.buildPayload();
        const editing = this.data.editing;
        const editingId = this.data.returnId;
        // 编辑模式 → updateSalesReturn；新建模式 → createSalesReturn
        const savePromise = editing
            ? updateSalesReturn(editingId, payload).then(() => editingId)
            : createSalesReturn(payload).then((res) => (res && res.id) || res);
        savePromise.then((id) => {
            if (submitAfterSave) {
                return submitSalesReturn(id).then(() => id);
            }
            return id;
        }).then((id) => {
            wx.hideLoading();
            wx.showToast({ title: submitAfterSave ? '提交成功' : (editing ? '保存修改成功' : '保存成功'), icon: 'success' });
            // 通知列表页刷新
            const pages = getCurrentPages();
            if (pages.length > 1) {
                const prevPage = pages[pages.length - 2];
                if (prevPage) prevPage.setData({ needRefresh: true });
            }
            setTimeout(() => {
                wx.redirectTo({ url: '/pkg-sales/pages/sales-return/detail?id=' + id });
            }, 800);
        }).catch((err) => {
            wx.hideLoading();
            this.setData({ submitting: false });
            console.error('保存失败', err);
            wx.showToast({ title: (err && err.message) || '保存失败', icon: 'none', duration: 2500 });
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
