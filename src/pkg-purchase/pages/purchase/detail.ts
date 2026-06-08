/**
 * 采购订单详情页
 */
import { getPurchaseOrderDetail, getPurchaseOrderItems, submitPurchaseOrder, approvePurchaseOrder, cancelPurchaseOrder, deletePurchaseOrder, getAllAccounts } from '../../../services/api';

Page({
    data: {
        orderId: null as number | null,
        order: null as any,
        items: [] as any[],
        loading: true,
        actionLoading: false,
        statusOptions: {
            DRAFT: '草稿',
            CONFIRMED: '已提交',
            APPROVED: '已审批',
            REJECTED: '已拒绝',
            CANCELLED: '已取消',
        } as Record<string, string>,
    },

    onLoad(options: any) {
        const { id } = options;
        console.log('详情页接收到的id:', id, 'options:', options);
        if (id) {
            this.setData({ orderId: Number(id) });
            this.loadOrderDetail();
        } else {
            wx.navigateBack();
        }
    },

    loadOrderDetail() {
        const { orderId } = this.data;
        if (!orderId) return;

        this.setData({ loading: true });

        Promise.all([
            getPurchaseOrderDetail(orderId),
            getPurchaseOrderItems(orderId),
            getAllAccounts(),
        ]).then(([order, items, accounts]: [any, any[], any[]]) => {
            // 转换数据格式以匹配 wxml 期望的结构
            const statusMap: Record<string, string> = {
                'DRAFT': '草稿',
                'CONFIRMED': '已提交',
                'APPROVED': '已审批',
                'REJECTED': '已拒绝',
                'CANCELLED': '已取消',
            };
            const statusName = statusMap[order.status] || order.status || '未知';
            // 转换 items 为 goods 格式
            const goods = (items || []).map((item: any) => ({
                id: item.id || item.skuId,
                productName: item.skuName || item.productName || '',
                skuCode: item.skuCode || '',
                qty: item.quantity || 0,
                unit: item.unit || '',
                price: item.unitPrice || 0,
                amount: (item.quantity || 0) * (item.unitPrice || 0),
            }));
            // 计算总金额
            const totalAmount = goods.reduce((sum: number, item: any) => sum + item.amount, 0);
            // 根据 accountId 查找账户名称
            const accountList = (accounts && (accounts as any).records) ? (accounts as any).records : (Array.isArray(accounts) ? accounts : []);
            const account = accountList.find((a: any) => a.id === order.accountId);
            const accountName = account ? `${account.accountName} - ${account.bankName || ''} ${account.accountNo || ''}` : (order.accountName || '-');
            // 合并到 order 对象
            order.goods = goods;
            order.approvalStatus = order.status;
            order.approvalStatusName = statusName;
            order.statusName = statusName;
            order.totalAmount = totalAmount;
            order.accountName = accountName;
            order.deliveryDate = order.deliveryDate || '-';
            order.paymentMethod = order.paymentMethod || '-';
            order.attachments = order.attachments || [];
            order.approvalRecords = order.approvalRecords || [];
            this.setData({
                order,
                items: items || [],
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
        if (!orderId) return;

        if (order.status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态可提交', icon: 'none' });
            return;
        }

        wx.showModal({
            title: '确认提交',
            content: '确定要提交此采购订单吗？',
            success: (res) => {
                if (res.confirm) {
                    this.doSubmit(orderId);
                }
            },
        });
    },

    doSubmit(orderId: number) {
        this.setData({ actionLoading: true });
        submitPurchaseOrder(orderId)
            .then(() => {
                wx.showToast({ title: '提交成功', icon: 'success' });
                this.loadOrderDetail();
                const pages = getCurrentPages();
                const prevPage = pages[pages.length - 2] as any;
                if (prevPage) prevPage.data.needRefresh = true;
            })
            .catch((err: any) => {
                wx.showToast({ title: err.message || '提交失败', icon: 'none' });
            })
            .finally(() => {
                this.setData({ actionLoading: false });
            });
    },

    onApprove() {
        const { orderId, order } = this.data;
        if (!orderId) return;

        if (order.status !== 'CONFIRMED') {
            wx.showToast({ title: '只有已提交状态可审批', icon: 'none' });
            return;
        }

        wx.showModal({
            title: '确认审批',
            content: '确定要通过此采购订单吗？',
            success: (res) => {
                if (res.confirm) {
                    this.doApprove(orderId);
                }
            },
        });
    },

    doApprove(orderId: number) {
        this.setData({ actionLoading: true });
        approvePurchaseOrder(orderId, { action: 'APPROVE' })
            .then(() => {
                wx.showToast({ title: '审批通过', icon: 'success' });
                this.loadOrderDetail();
                const pages = getCurrentPages();
                const prevPage = pages[pages.length - 2] as any;
                if (prevPage) prevPage.data.needRefresh = true;
            })
            .catch((err: any) => {
                wx.showToast({ title: err.message || '审批失败', icon: 'none' });
            })
            .finally(() => {
                this.setData({ actionLoading: false });
            });
    },

    onReject() {
        const { orderId, order } = this.data;
        if (!orderId) return;

        if (order.status !== 'CONFIRMED') {
            wx.showToast({ title: '只有已提交状态可审批', icon: 'none' });
            return;
        }

        wx.showModal({
            title: '确认拒绝',
            content: '确定要拒绝此采购订单吗？',
            success: (res) => {
                if (res.confirm) {
                    this.doReject(orderId);
                }
            },
        });
    },

    doReject(orderId: number) {
        this.setData({ actionLoading: true });
        approvePurchaseOrder(orderId, { action: 'REJECT' })
            .then(() => {
                wx.showToast({ title: '已拒绝', icon: 'success' });
                this.loadOrderDetail();
                const pages = getCurrentPages();
                const prevPage = pages[pages.length - 2] as any;
                if (prevPage) prevPage.data.needRefresh = true;
            })
            .catch((err: any) => {
                wx.showToast({ title: err.message || '操作失败', icon: 'none' });
            })
            .finally(() => {
                this.setData({ actionLoading: false });
            });
    },

    onCancel() {
        const { orderId, order } = this.data;
        if (!orderId) return;

        if (order.status !== 'DRAFT' && order.status !== 'CONFIRMED') {
            wx.showToast({ title: '当前状态不允许取消', icon: 'none' });
            return;
        }

        wx.showModal({
            title: '确认取消',
            content: '确定要取消此采购订单吗？',
            success: (res) => {
                if (res.confirm) {
                    this.doCancel(orderId);
                }
            },
        });
    },

    doCancel(orderId: number) {
        this.setData({ actionLoading: true });
        cancelPurchaseOrder(orderId)
            .then(() => {
                wx.showToast({ title: '已取消', icon: 'success' });
                this.loadOrderDetail();
                const pages = getCurrentPages();
                const prevPage = pages[pages.length - 2] as any;
                if (prevPage) prevPage.data.needRefresh = true;
            })
            .catch((err: any) => {
                wx.showToast({ title: err.message || '操作失败', icon: 'none' });
            })
            .finally(() => {
                this.setData({ actionLoading: false });
            });
    },

    onEdit() {
        const { orderId, order } = this.data;
        if (!orderId) return;

        if (order.status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态可编辑', icon: 'none' });
            return;
        }

        wx.navigateTo({ url: `/pkg-purchase/pages/purchase/create?id=${orderId}` });
    },

    onDelete() {
        const { orderId, order } = this.data;
        if (!orderId) return;

        if (order.status !== 'DRAFT' && order.status !== 'CANCELLED' && order.status !== 'REJECTED') {
            wx.showToast({ title: '当前状态不允许删除', icon: 'none' });
            return;
        }

        wx.showModal({
            title: '确认删除',
            content: '确定要删除此采购订单吗？删除后不可恢复。',
            success: (res) => {
                if (res.confirm) {
                    this.doDelete(orderId as number);
                }
            },
        });
    },

    doDelete(orderId: number) {
        this.setData({ actionLoading: true });
        deletePurchaseOrder(orderId)
            .then(() => {
                wx.showToast({ title: '已删除', icon: 'success' });
                setTimeout(() => { wx.navigateBack(); }, 1000);
            })
            .catch((err: any) => {
                wx.showToast({ title: err.message || '删除失败', icon: 'none' });
            })
            .finally(() => {
                this.setData({ actionLoading: false });
            });
    },
});
