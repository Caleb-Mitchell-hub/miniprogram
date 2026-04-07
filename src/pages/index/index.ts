/**
 * 首页/审批概览
 */
// import { getPendingApprovals, getRecentOrders } from '../../services/api';

// 格式化日期的简单实现
function formatDate(date: Date | string | number, format: string): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return format.replace('YYYY', String(year)).replace('MM', month).replace('DD', day);
}

const StatusMap: Record<string, { label: string; color: string }> = {
    PENDING: { label: '待审批', color: '#F59E0B' },
    APPROVED: { label: '已审批', color: '#10B981' },
    REJECTED: { label: '已拒绝', color: '#EF4444' },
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
            { value: 3, label: '待审批', color: '#F59E0B', icon: 'approval' },
            { value: 5, label: '待入库', color: '#3B82F6', icon: 'inventory' },
            { value: 2, label: '待出库', color: '#10B981', icon: 'sales' },
            { value: 8, label: '今日订单', color: '#6366F1', icon: 'order' },
        ],
        // 待我审批列表
        pendingApprovals: [
            { id: 1, orderNo: 'PO20260401001', orderType: 'purchase', orderTypeName: '采购', totalAmount: 15000, status: 'PENDING', statusName: '待审批' },
            { id: 2, orderNo: 'SO20260401002', orderType: 'sales', orderTypeName: '销售', totalAmount: 28000, status: 'PENDING', statusName: '待审批' },
            { id: 3, orderNo: 'PO20260401003', orderType: 'purchase', orderTypeName: '采购', totalAmount: 8500, status: 'PENDING', statusName: '待审批' },
        ] as any[],
        // 最近订单
        recentOrders: [
            { id: 1, orderNo: 'SO20260401001', orderType: 'sales', orderTypeName: '销售', customerName: '深圳科技有限公司', totalAmount: 45000, status: 'APPROVED', statusName: '已审批' },
            { id: 2, orderNo: 'PO20260401002', orderType: 'purchase', orderTypeName: '采购', supplierName: '广州供应链公司', totalAmount: 32000, status: 'PENDING', statusName: '待审批' },
            { id: 3, orderNo: 'SO20260401003', orderType: 'sales', orderTypeName: '销售', customerName: '北京贸易集团', totalAmount: 18000, status: 'APPROVED', statusName: '已审批' },
        ] as any[],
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
    },

    onShow() {
        // 不需要每次都刷新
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
            wx.navigateTo({ url: '/pages/purchase/create' });
        } else if (type === 'sales') {
            wx.navigateTo({ url: '/pages/sales/create' });
        } else if (type === 'inventory') {
            wx.switchTab({ url: '/pages/inventory/index' });
        } else if (type === 'report') {
            wx.navigateTo({ url: '/pages/report/index' });
        }
    },

    // 统计卡片点击
    onStatTap(e: any) {
        const { index } = e.currentTarget.dataset;
        if (index === 0) {
            wx.navigateTo({ url: '/pages/approval/list' });
        }
    },

    // 查看全部审批
    onViewAllApprovals() {
        wx.navigateTo({ url: '/pages/approval/list' });
    },

    // 审批项点击
    onApprovalItem(e: any) {
        const { id, type } = e.currentTarget.dataset;
        if (type === 'purchase') {
            wx.navigateTo({ url: `/pages/purchase/detail?id=${id}` });
        } else {
            wx.navigateTo({ url: `/pages/sales/detail?id=${id}` });
        }
    },

    // 订单项点击
    onOrderItem(e: any) {
        const { id, type } = e.currentTarget.dataset;
        if (type === 'purchase') {
            wx.navigateTo({ url: `/pages/purchase/detail?id=${id}` });
        } else {
            wx.navigateTo({ url: `/pages/sales/detail?id=${id}` });
        }
    },
});
