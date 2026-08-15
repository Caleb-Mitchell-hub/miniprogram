/**
 * 销售退货单详情页
 */
const {
  getSalesReturnDetail,
  getSalesReturnItems,
  submitSalesReturn,
  cancelSalesReturn,
  deleteSalesReturn,
  getCurrentTask,
  getProcessHistory,
  getCustomerDetail,
  getWarehouseDetail,
} = require('../../../services/api');

Page({
    data: {
        orderId: null,
        order: null,
        goods: [],
        loading: true,
        actionLoading: false,
        processInfo: {
            currentTask: null,
            finished: false,
            resultText: '',
            diagramUrl: '',
            processNodes: [],
            historyNodes: [],
        },
    },

    onLoad(options) {
        const { id } = options;
        if (id) {
            this.setData({ orderId: Number(id) });
            this.loadOrderDetail();
        } else {
            wx.navigateBack();
        }
    },

    onShow() {
        if (this.data.orderId) {
            this.loadOrderDetail();
        }
    },

    loadOrderDetail() {
        const { orderId } = this.data;
        if (!orderId) return;

        this.setData({ loading: true });

        // 状态名称映射（5 状态）
        const statusMap = {
            DRAFT: '草稿',
            CONFIRMED: '待审批',
            APPROVED: '已审批',
            REJECTED: '已驳回',
            CANCELLED: '已取消',
        };

        getSalesReturnDetail(orderId).then((res) => {
            // 后端实际返回 { order, items } 嵌套结构，order 才是真正的单据数据
            const orderData = (res && res.order) ? res.order : (res || {});
            const statusName = statusMap[orderData.status] || orderData.status || '未知';

            // 拉明细（明细接口直接返回数组，但兜底处理 records/items）
            return getSalesReturnItems(orderId).then((items) => {
                const itemList = Array.isArray(items) ? items : (items.records || items.items || []);

                const goods = (itemList || []).map((item) => ({
                    id: item.id || item.skuId,
                    skuId: item.skuId,
                    skuName: item.skuName || item.productName || '',
                    skuCode: item.skuCode || '',
                    unitPrice: item.unitPrice || 0,
                    quantity: item.quantity || 0,
                    unit: item.unit || '',
                    amount: (item.quantity || 0) * (item.unitPrice || 0),
                }));

                // 总金额：优先用后端 totalAmount，否则前端累加
                const totalAmount = orderData.totalAmount != null
                    ? Number(orderData.totalAmount)
                    : goods.reduce((sum, it) => sum + it.amount, 0);

                const order = Object.assign({}, orderData, {
                    approvalStatus: orderData.status,
                    approvalStatusName: statusName,
                    statusName: statusName,
                    totalAmount: totalAmount,
                    goods: goods,
                });

                // 后端 getDetail 没填 customerName/warehouseName，这里并行补齐
                const lookups = [];
                if (orderData.customerId) {
                    lookups.push(
                        getCustomerDetail(orderData.customerId)
                            .then((c) => { order.customerName = (c && c.customerName) || ''; })
                            .catch(() => {})
                    );
                }
                if (orderData.warehouseId) {
                    lookups.push(
                        getWarehouseDetail(orderData.warehouseId)
                            .then((w) => { order.warehouseName = (w && w.warehouseName) || ''; })
                            .catch(() => {})
                    );
                }
                Promise.all(lookups).then(() => {
                    this.setData({
                        order,
                        loading: false,
                    });
                    this.loadProcessInfo();
                });
            });
        }).catch((err) => {
            console.error('加载退货单详情失败', err);
            this.setData({ loading: false });
            wx.showToast({ title: (err && err.message) || '加载失败', icon: 'none' });
        });
    },

    loadProcessInfo() {
        const { orderId, order } = this.data;
        if (!orderId || !order || order.status === 'DRAFT' || !order.id) return;
        Promise.all([
            getCurrentTask('SALES_RETURN', order.id),
            getProcessHistory('SALES_RETURN', order.id),
        ]).then((results) => {
            const currentTask = results[0];
            const historyData = results[1] || {};
            const historyNodes = historyData.historyNodes || [];
            const processNodes = historyNodes.map((node) => {
                let status = node.action;
                let statusText = node.actionText || '';
                let isCurrent = false;
                if (node.nodeType === 'USER_TASK' && !node.endTime) {
                    status = 'PENDING';
                    statusText = '待审批';
                    isCurrent = true;
                }
                return {
                    nodeName: node.nodeName,
                    status: status,
                    statusText: statusText,
                    assigneeName: node.assigneeName || '',
                    endTime: node.endTime || '',
                    comment: node.comment || '',
                    isCurrent: isCurrent,
                };
            });
            let activeCurrentTask = currentTask;
            if (!activeCurrentTask && processNodes.length > 0) {
                const pendingNode = processNodes.find((n) => n.isCurrent);
                if (pendingNode) {
                    activeCurrentTask = { taskName: pendingNode.nodeName, assigneeName: pendingNode.assigneeName };
                }
            }
            let finished = historyData.finished;
            if (processNodes.length > 0 && !finished) {
                const hasEndNode = processNodes.some((n) => n.nodeType === 'END_EVENT' && n.endTime);
                if (hasEndNode) finished = true;
            }
            this.setData({
                processInfo: {
                    currentTask: activeCurrentTask,
                    finished: finished || false,
                    resultText: historyData.resultText || (finished ? '通过' : ''),
                    diagramUrl: historyData.diagramUrl || '',
                    processNodes: processNodes,
                    historyNodes: historyNodes,
                },
            });
        }).catch((err) => {
            console.warn('加载审批流失败', err);
            this.setData({
                processInfo: {
                    currentTask: null,
                    finished: false,
                    resultText: '',
                    diagramUrl: '',
                    processNodes: [],
                    historyNodes: [],
                },
            });
        });
    },

    onSubmit() {
        const { orderId, order } = this.data;
        if (!order || order.status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态才能提交', icon: 'none' });
            return;
        }
        wx.showModal({
            title: '提交审批',
            content: '确定要提交这笔退货单进行审批吗？',
            success: (res) => {
                if (res.confirm) {
                    this.setData({ actionLoading: true });
                    submitSalesReturn(orderId).then(() => {
                        wx.showToast({ title: '提交成功', icon: 'success' });
                        // 通知列表页刷新
                        const pages = getCurrentPages();
                        if (pages.length > 1) {
                            const prevPage = pages[pages.length - 2];
                            if (prevPage) prevPage.setData({ needRefresh: true });
                        }
                        this.loadOrderDetail();
                    }).catch((err) => {
                        wx.showToast({ title: err.message || '提交失败', icon: 'none' });
                    }).finally(() => {
                        this.setData({ actionLoading: false });
                    });
                }
            },
        });
    },

    onCancel() {
        const { orderId, order } = this.data;
        if (!order || (order.status !== 'DRAFT' && order.status !== 'CONFIRMED')) {
            wx.showToast({ title: '当前状态无法取消', icon: 'none' });
            return;
        }
        wx.showModal({
            title: '取消退货单',
            content: '确定要取消这笔退货单吗？',
            success: (res) => {
                if (res.confirm) {
                    this.setData({ actionLoading: true });
                    cancelSalesReturn(orderId).then(() => {
                        wx.showToast({ title: '已取消', icon: 'success' });
                        const pages = getCurrentPages();
                        if (pages.length > 1) {
                            const prevPage = pages[pages.length - 2];
                            if (prevPage) prevPage.setData({ needRefresh: true });
                        }
                        this.loadOrderDetail();
                    }).catch((err) => {
                        wx.showToast({ title: err.message || '取消失败', icon: 'none' });
                    }).finally(() => {
                        this.setData({ actionLoading: false });
                    });
                }
            },
        });
    },

    onDelete() {
        const { orderId, order } = this.data;
        if (!order || order.status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态才能删除', icon: 'none' });
            return;
        }
        wx.showModal({
            title: '确认删除',
            content: '确定要删除这笔退货单吗？删除后不可恢复。',
            success: (res) => {
                if (res.confirm) {
                    wx.showLoading({ title: '删除中...' });
                    deleteSalesReturn(orderId).then(() => {
                        wx.hideLoading();
                        wx.showToast({ title: '删除成功', icon: 'success' });
                        const pages = getCurrentPages();
                        if (pages.length > 1) {
                            const prevPage = pages[pages.length - 2];
                            if (prevPage) prevPage.setData({ needRefresh: true });
                        }
                        setTimeout(() => wx.navigateBack(), 800);
                    }).catch((err) => {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '删除失败', icon: 'none' });
                    });
                }
            },
        });
    },

    onEdit() {
        const { order } = this.data;
        // 编辑草稿：传 salesOrderId（让后端能拉可退明细）+ returnId（标记是编辑模式）
        const salesOrderId = order && order.salesOrderId ? order.salesOrderId : '';
        const url = '/pkg-sales/pages/sales-return/create?returnId=' + this.data.orderId
            + (salesOrderId ? '&salesOrderId=' + salesOrderId : '');
        wx.navigateTo({ url });
    },
});
