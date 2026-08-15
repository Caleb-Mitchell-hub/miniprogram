Page({
  data: {
    list: [
      { id: 1, orderNo: 'TR20260401001', fromWarehouseName: '深圳仓库', toWarehouseName: '广州仓库', totalQuantity: 50, status: 'COMPLETED', statusName: '已完成', createdAt: '2026-04-01 10:00' },
      { id: 2, orderNo: 'TR20260401002', fromWarehouseName: '广州仓库', toWarehouseName: '东莞仓库', totalQuantity: 30, status: 'IN_TRANSIT', statusName: '调拨中', createdAt: '2026-04-01 09:30' },
      { id: 3, orderNo: 'TR20260401003', fromWarehouseName: '深圳仓库', toWarehouseName: '佛山仓库', totalQuantity: 80, status: 'PENDING', statusName: '待处理', createdAt: '2026-04-01 08:45' },
      { id: 4, orderNo: 'TR20260401004', fromWarehouseName: '东莞仓库', toWarehouseName: '深圳仓库', totalQuantity: 25, status: 'COMPLETED', statusName: '已完成', createdAt: '2026-03-31 16:00' },
    ] as any[],
    currentStatus: '',
  },

  onLoad() {
    // 使用模拟数据
  },

  onFilter(e: any) {
    const { status } = e.currentTarget.dataset;
    this.setData({ currentStatus: status });
  },

  onCreate() {
    wx.navigateTo({ url: '/pkg-system/pages/transfer/create' });
  },

  onItemTap(e: any) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pkg-system/pages/transfer/detail?id=${id}` });
  },
});
