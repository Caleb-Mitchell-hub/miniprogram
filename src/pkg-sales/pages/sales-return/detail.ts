/**
 * 销售退货单详情页
 */
import {
  getSalesReturnDetail,
  getSalesReturnItems,
  submitSalesReturn,
  cancelSalesReturn,
  deleteSalesReturn,
} from '../../services/api';

Page({
    data: {
        orderId: null as number | null,
        order: null as any,
        goods: [] as any[],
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

    onLoad(options: any) {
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

        Promise.all([
            getSalesReturnDetail(orderId),
            getSalesReturnItems(orderId),
        ]).then(([order, items]: [any, any]) => {
            // 状态名称映射（5 状态）
            const statusMap: Record<string, string> = {
                DRAFT: '草稿',
                CONFIRMED: '待审批',
                APPROVED: '已审批',
                REJECTED: '已驳回',
                CANCELLED: '已取消',
            };
            const statusName = statusMap[order.status] || order.status || '未知';

            // 转换 items 格式
            const goods = (items || []).map((item: any) => ({
                id: item.id || item.skuId,
                skuId: item.skuId,
                skuName: item.skuName || item.productName || '',
                skuCode: item.skuCode || '',
                unitPrice: item.unitPrice || 0,
                quantity: item.quantity || 0,
                unit: item.unit || '',
                amount: (item.quantity || 0) * (item.unitPrice || 0),
            }));

            // 计算总金额
            const totalAmount = goods.reduce((sum: number, item: any) => sum + item.amount, 0);

            // 合并到 order 对象
            order.approvalStatus = order.status;
            order.approvalStatusName = statusName;
            order.statusName = statusName;
            order.totalAmount = totalAmount;
            order.goods = goods;

            this.setData({
                order,
                loading: false,
            });
        }).catch((err: any) => {
            console.error('加载退货单详情失败', err);
            this.setData({ loading: false });
            wx.showToast({ title: err.message || '加载失败', icon: 'none' });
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
                    submitSalesReturn(orderId!).then(() => {
                        wx.showToast({ title: '提交成功', icon: 'success' });
                        // 通知列表页刷新
                        const pages = getCurrentPages();
                        if (pages.length > 1) {
                            const prevPage = pages[pages.length - 2] as any;
                            if (prevPage) prevPage.setData({ needRefresh: true });
                        }
                        this.loadOrderDetail();
                    }).catch((err: any) => {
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
                    cancelSalesReturn(orderId!).then(() => {
                        wx.showToast({ title: '已取消', icon: 'success' });
                        const pages = getCurrentPages();
                        if (pages.length > 1) {
                            const prevPage = pages[pages.length - 2] as any;
                            if (prevPage) prevPage.setData({ needRefresh: true });
                        }
                        this.loadOrderDetail();
                    }).catch((err: any) => {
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
                    deleteSalesReturn(orderId!).then(() => {
                        wx.hideLoading();
                        wx.showToast({ title: '删除成功', icon: 'success' });
                        const pages = getCurrentPages();
                        if (pages.length > 1) {
                            const prevPage = pages[pages.length - 2] as any;
                            if (prevPage) prevPage.setData({ needRefresh: true });
                        }
                        setTimeout(() => wx.navigateBack(), 800);
                    }).catch((err: any) => {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '删除失败', icon: 'none' });
                    });
                }
            },
        });
    },

    onEdit() {
        const { orderId } = this.data;
        wx.navigateTo({ url: '/pkg-sales/pages/sales-return/create?salesOrderId=' + orderId });
    },
});
