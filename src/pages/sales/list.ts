/**
 * 销售订单列表页
 */
// import { getSalesOrderList } from '../../services/api';

Page({
    data: {
        list: [
            { id: 1, orderNo: 'SO20260401001', customerName: '深圳科技有限公司', orderDate: '2026-04-01', totalAmount: 45000, status: 'PENDING', statusName: '待审批' },
            { id: 2, orderNo: 'SO20260401002', customerName: '广州贸易集团', orderDate: '2026-04-01', totalAmount: 28000, status: 'APPROVED', statusName: '已审批' },
            { id: 3, orderNo: 'SO20260401003', customerName: '北京贸易公司', orderDate: '2026-03-31', totalAmount: 18000, status: 'PENDING', statusName: '待审批' },
            { id: 4, orderNo: 'SO20260401004', customerName: '上海贸易集团', orderDate: '2026-03-30', totalAmount: 62000, status: 'COMPLETED', statusName: '已完成' },
            { id: 5, orderNo: 'SO20260401005', customerName: '杭州科技公司', orderDate: '2026-03-29', totalAmount: 35000, status: 'REJECTED', statusName: '已拒绝' },
        ] as any[],
        page: 1,
        pageSize: 10,
        total: 5,
        loading: false,
        refreshing: false,
        currentStatus: '',
    },

    onLoad() {
        // 使用模拟数据
    },

    onShow() {
        // 从详情页返回时刷新
    },

    onPullDownRefresh() {
        this.setData({ refreshing: true });
        setTimeout(() => {
            this.setData({ refreshing: false });
            wx.stopPullDownRefresh();
        }, 500);
    },

    onReachBottom() {
        // 模拟数据不需要分页加载
    },

    onFilterChange(e: any) {
        const { status } = e.currentTarget.dataset;
        this.setData({ currentStatus: status, page: 1 });
    },

    onCreate() {
        wx.navigateTo({ url: '/pages/sales/create' });
    },

    onItemTap(e: any) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: `/pages/sales/detail?id=${id}` });
    },
});
