/**
 * 首页/审批概览
 */
import { getPendingApprovals, getMyOrders } from '../../services/api';

// 格式化日期的简单实现
function formatDate(date: Date | string | number, format: string): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return format.replace('YYYY', String(year)).replace('MM', month).replace('DD', day);
}

const StatusMap: Record<string, { label: string; color: string }> = {
    DRAFT: { label: '草稿', color: '#909399' },
    CONFIRMED: { label: '已提交', color: '#409EFF' },
    APPROVED: { label: '已审批', color: '#10B981' },
    REJECTED: { label: '已拒绝', color: '#EF4444' },
    CANCELLED: { label: '已取消', color: '#909399' },
};

Page({
    data: {
        greeting: '',
        date: formatDate(new Date(), 'YYYY-MM-DD'),
        weekDay: '周' + ['日', '一', '二', '三', '四', '五', '六'][new Date().getDay()],
        userInfo: {
            realName: '用户',
            avatar: ''
        },
        // 统计卡片
        stats: [
            { value: 0, label: '待审批', color: '#F59E0B', icon: 'approval' },
            { value: 0, label: '待入库', color: '#3B82F6', icon: 'inventory' },
            { value: 0, label: '待出库', color: '#10B981', icon: 'sales' },
            { value: 0, label: '今日订单', color: '#6366F1', icon: 'order' },
        ],
        // 我的订单列表
        orders: [] as any[],
        // 待我审批列表
        pendingApprovals: [] as any[],
        // 快捷操作
        quickActions: [
            { type: 'purchase', label: '新建采购单', icon: 'purchase', color: '#6366F1' },
            { type: 'sales', label: '新建销售单', icon: 'sales', color: '#10B981' },
            { type: 'inventory', label: '库存查询', icon: 'inventory', color: '#3B82F6' },
            { type: 'report', label: '数据报表', icon: 'report', color: '#F59E0B' },
        ],
        // 刷新状态
        refreshing: false,
        loading: false,
    },

    onLoad() {
        this.initGreeting();
        this.initUserInfo();
        this.loadData();
    },

    onShow() {
        // 每次进入都刷新
        this.loadData();
    },

    // 加载数据
    loadData() {
        this.setData({ loading: true });
        // 并行加载我的订单和待审批列表
        Promise.all([
            getMyOrders({ page: 1, pageSize: 20 }),
            getPendingApprovals({ page: 1, pageSize: 10 }),
        ]).then(([ordersRes, approvalsRes]: [any, any]) => {
            // 处理我的订单
            const orders = (ordersRes.records || []).map((item: any) => ({
                ...item,
                amountStr: item.amount ? Number(item.amount).toLocaleString('zh-CN') : '0',
            }));
            // 处理待审批
            const approvals = approvalsRes.records || [];
            // 更新统计
            const today = new Date().toISOString().split('T')[0];
            const todayOrders = (ordersRes.records || []).filter((o: any) =>
                o.createdAt && o.createdAt.startsWith(today)
            );
            this.setData({
                orders,
                pendingApprovals: approvals,
                stats: [
                    { value: approvals.length || 0, label: '待审批', color: '#F59E0B', icon: 'approval' },
                    { value: 0, label: '待入库', color: '#3B82F6', icon: 'inventory' },
                    { value: 0, label: '待出库', color: '#10B981', icon: 'sales' },
                    { value: todayOrders.length || 0, label: '今日订单', color: '#6366F1', icon: 'order' },
                ],
                loading: false,
                refreshing: false,
            });
        }).catch((err: any) => {
            console.error('加载数据失败', err);
            this.setData({ loading: false, refreshing: false });
        });
    },

    // 下拉刷新
    onPullDownRefresh() {
        this.setData({ refreshing: true });
        setTimeout(() => {
            this.setData({ refreshing: false });
            wx.stopPullDownRefresh();
        }, 1000);
    },

    // 初始化问候语
    initGreeting() {
        const hour = new Date().getHours();
        let greeting = '早上好';
        if (hour >= 12 && hour < 18)
            greeting = '下午好';
        else if (hour >= 18)
            greeting = '晚上好';
        this.setData({ greeting });
    },

    // 初始化用户信息
    initUserInfo() {
        const userInfo = wx.getStorageSync('userInfo') || { realName: '测试用户' };
        this.setData({ userInfo });
    },

    // 快捷操作点击
    onQuickAction(e: any) {
        const { type } = e.currentTarget.dataset;
        if (type === 'purchase') {
            wx.navigateTo({ url: '/pkg-purchase/pages/purchase/create' });
        } else if (type === 'sales') {
            wx.navigateTo({ url: '/pkg-sales/pages/sales/create' });
        } else if (type === 'inventory') {
            wx.navigateTo({ url: '/pkg-inventory/pages/inventory/index' });
        } else if (type === 'report') {
            wx.navigateTo({ url: '/pkg-system/pages/report/center' });
        }
    },

    // 统计卡片点击
    onStatTap(e: any) {
        const { index } = e.currentTarget.dataset;
        if (index === 0) {
            wx.navigateTo({ url: '/pkg-finance/pages/approval/list' });
        }
    },

    // 查看全部审批
    onViewAllApprovals() {
        wx.navigateTo({ url: '/pkg-finance/pages/approval/list' });
    },

    // 审批项点击
    onApprovalItem(e: any) {
        const { id, biztype } = e.currentTarget.dataset;
        if (biztype === 'PURCHASE') {
            wx.navigateTo({ url: `/pkg-purchase/pages/purchase/detail?id=${id}` });
        } else {
            wx.navigateTo({ url: `/pkg-sales/pages/sales/detail?id=${id}` });
        }
    },

    // 订单项点击
    onOrderItem(e: any) {
        const { id, biztype } = e.currentTarget.dataset;
        if (biztype === 'PURCHASE') {
            wx.navigateTo({ url: `/pkg-purchase/pages/purchase/detail?id=${id}` });
        } else {
            wx.navigateTo({ url: `/pkg-sales/pages/sales/detail?id=${id}` });
        }
    },
});
