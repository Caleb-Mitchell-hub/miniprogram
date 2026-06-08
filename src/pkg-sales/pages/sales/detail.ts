/**
 * 销售订单详情页
 */
import { getSalesOrderDetail, getSalesOrderItems, submitSalesOrder, cancelSalesOrder, getAllAccounts } from '../../../services/api';

Page({
    data: {
        orderId: null as number | null,
        order: null as any,
        items: [] as any[],
        loading: true,
        actionLoading: false,
        statusOptions: {
            DRAFT: '草稿',
            SUBMITTED: '已提交',
            APPROVED: '已审批',
            REJECTED: '已拒绝',
            CANCELLED: '已取消',
        } as Record<string, string>,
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
            getSalesOrderDetail(orderId),
            getSalesOrderItems(orderId),
            getAllAccounts(),
        ]).then(([order, items, accounts]: [any, any, any]) => {
            // 状态名称映射
            const statusMap: Record<string, string> = {
                'DRAFT': '草稿',
                'SUBMITTED': '已提交',
                'APPROVED': '已审批',
                'REJECTED': '已拒绝',
                'CANCELLED': '已取消',
            };
            const statusName = statusMap[order.status] || order.status || '未知';

            // 转换 items 格式
            const goods = (items || []).map((item: any) => ({
                id: item.id || item.skuId,
                productName: item.skuName || item.productName || item.goodsName || '',
                skuCode: item.skuCode || '',
                unitPrice: item.unitPrice || 0,
                quantity: item.quantity || 0,
                unit: item.unit || '',
                amount: (item.quantity || 0) * (item.unitPrice || 0),
            }));

            // 计算总金额
            const totalAmount = goods.reduce((sum: number, item: any) => sum + item.amount, 0);

            // 根据 accountId 查找账户名称
            const accountList = (accounts && accounts.records) ? accounts.records : (Array.isArray(accounts) ? accounts : []);
            const account = accountList.find((a: any) => a.id === order.accountId);
            const accountName = account ? `${account.accountName} - ${account.bankName || ''} ${account.accountNo || ''}` : (order.accountName || '-');

            // 合并到 order 对象
            order.approvalStatus = order.status;
            order.approvalStatusName = statusName;
            order.statusName = statusName;
            order.totalAmount = totalAmount;
            order.accountName = accountName;
            order.paymentMethod = order.paymentMethod || '-';
            order.createdAt = order.createdAt || '-';
            order.creatorName = order.creatorName || '-';
            order.goods = goods;

            this.setData({
                order,
                loading: false,
            });
        }).catch((err: any) => {
            console.error('加载订单详情失败', err);
            this.setData({ loading: false });
            wx.showToast({ title: err.message || '加载失败', icon: 'none' });
        });
    },

    onBack() {
        wx.navigateBack();
    },

    onSubmit() {
        const { orderId, order } = this.data;
        if (order.status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态才能提交', icon: 'none' });
            return;
        }
        wx.showModal({
            title: '提交审批',
            content: '确定要提交这笔订单进行审批吗？提交后将进入审批流程。',
            success: (res) => {
                if (res.confirm) {
                    this.setData({ actionLoading: true });
                    submitSalesOrder(orderId!).then(() => {
                        wx.showToast({ title: '提交成功', icon: 'success' });
                        this.loadOrderDetail();
                    }).catch((err: any) => {
                        wx.showToast({ title: err.message || '提交失败', icon: 'none' });
                    }).finally(() => {
                        this.setData({ actionLoading: false });
                    });
                }
            }
        });
    },

    onApprove() {
        wx.showToast({ title: '审批功能需在审批中心操作', icon: 'none' });
    },

    onReject() {
        wx.showToast({ title: '审批功能需在审批中心操作', icon: 'none' });
    },

    onCancel() {
        const { orderId, order } = this.data;
        if (['DRAFT', 'SUBMITTED', 'CONFIRMED'].indexOf(order.status) === -1) {
            wx.showToast({ title: '当前状态无法取消', icon: 'none' });
            return;
        }
        wx.showModal({
            title: '取消订单',
            content: '确定要取消这笔订单吗？',
            success: (res) => {
                if (res.confirm) {
                    this.setData({ actionLoading: true });
                    cancelSalesOrder(orderId!).then(() => {
                        wx.showToast({ title: '已取消', icon: 'success' });
                        this.loadOrderDetail();
                    }).catch((err: any) => {
                        wx.showToast({ title: err.message || '取消失败', icon: 'none' });
                    }).finally(() => {
                        this.setData({ actionLoading: false });
                    });
                }
            }
        });
    },

    onEdit() {
        const { order, orderId } = this.data;
        if (order.status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态才能编辑', icon: 'none' });
            return;
        }
        wx.navigateTo({ url: '/pkg-sales/pages/sales/create?id=' + orderId });
    },

    onApplyReturn() {
        const { orderId } = this.data;
        wx.navigateTo({ url: '/pkg-sales/pages/sales-return/create?salesOrderId=' + orderId });
    },
});