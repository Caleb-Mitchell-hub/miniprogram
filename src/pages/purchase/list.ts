/**
 * 采购订单列表页
 */
// import { getPurchaseOrderList } from '../../services/api';

Page({
    data: {
        list: [] as any[],
        page: 1,
        pageSize: 10,
        total: 0,
        loading: false,
        refreshing: false,
        currentStatus: '',
    },

    onLoad() {
        this.loadData();
    },

    onShow() {
        // 从详情页返回时刷新
        const pages = getCurrentPages();
        if (pages.length > 1) {
            const prevPage = pages[pages.length - 2] as any;
            if (prevPage && prevPage.data.needRefresh) {
                this.setData({ page: 1, list: [] });
                this.loadData();
                prevPage.data.needRefresh = false;
            }
        }
    },

    // 加载数据
    loadData() {
        this.setData({ loading: true });
        
        // 模拟数据
        setTimeout(() => {
            const mockList = [
                { id: 1, orderNo: 'PO20260401001', supplierName: '深圳供应链公司', orderDate: '2026-04-01', totalAmount: 15000, status: 'PENDING', statusName: '待审批' },
                { id: 2, orderNo: 'PO20260401002', supplierName: '广州贸易公司', orderDate: '2026-04-01', totalAmount: 28000, status: 'APPROVED', statusName: '已审批' },
                { id: 3, orderNo: 'PO20260401003', supplierName: '东莞制造商', orderDate: '2026-03-31', totalAmount: 42000, status: 'PENDING', statusName: '待审批' },
                { id: 4, orderNo: 'PO20260401004', supplierName: '佛山物流公司', orderDate: '2026-03-30', totalAmount: 18500, status: 'COMPLETED', statusName: '已完成' },
                { id: 5, orderNo: 'PO20260401005', supplierName: '珠海供应商', orderDate: '2026-03-29', totalAmount: 32000, status: 'REJECTED', statusName: '已拒绝' },
            ];
            
            this.setData({
                list: mockList,
                total: mockList.length,
                loading: false,
            });
        }, 500);
    },

    // 下拉刷新
    onPullDownRefresh() {
        this.setData({ page: 1, list: [], refreshing: true });
        this.loadData();
        setTimeout(() => {
            this.setData({ refreshing: false });
            wx.stopPullDownRefresh();
        }, 500);
    },

    // 上拉加载更多
    onReachBottom() {
        if (this.data.loading || this.data.list.length >= this.data.total) {
            return;
        }
        this.setData({ page: this.data.page + 1 });
        this.loadData();
    },

    // 筛选状态
    onFilterChange(e: any) {
        const { status } = e.currentTarget.dataset;
        this.setData({ currentStatus: status, page: 1, list: [] });
        this.loadData();
    },

    // 新建采购单
    onCreate() {
        wx.navigateTo({ url: '/pages/purchase/create' });
    },

    // 列表项点击
    onItemTap(e: any) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: `/pages/purchase/detail?id=${id}` });
    },
});
