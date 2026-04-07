Page({
  data: {
    activeTab: 'pending',
    pendingList: [
      { id: 1, bizNo: 'PO20260401001', bizType: 'PURCHASE', bizTypeName: '采购', amount: 15000, supplierName: '苹果供应商', createdAt: '2026-04-01 10:00' },
      { id: 2, bizNo: 'SO20260401002', bizType: 'SALES', bizTypeName: '销售', amount: 28000, customerName: '某某商贸公司', createdAt: '2026-04-01 09:30' },
      { id: 3, bizNo: 'PO20260401003', bizType: 'PURCHASE', bizTypeName: '采购', amount: 8500, supplierName: '小米供应商', createdAt: '2026-04-01 08:45' },
    ] as any[],
    approvedList: [
      { id: 4, bizNo: 'SO20260401004', bizType: 'SALES', bizTypeName: '销售', amount: 45000, customerName: '深圳科技公司', createdAt: '2026-03-31 16:00', action: 'APPROVED', actionName: '已通过', approvedAt: '2026-03-31 16:30' },
      { id: 5, bizNo: 'PO20260401005', bizType: 'PURCHASE', bizTypeName: '采购', amount: 32000, supplierName: '华为供应商', createdAt: '2026-03-31 14:30', action: 'APPROVED', actionName: '已通过', approvedAt: '2026-03-31 15:00' },
    ] as any[],
    pendingCount: 3,
    loading: false,
    refreshing: false,
  },

  onLoad() {},

  onBack() {
    wx.navigateBack();
  },

  onPullDownRefresh() {
    this.setData({ refreshing: true });
    setTimeout(() => {
      this.setData({ refreshing: false });
      wx.stopPullDownRefresh();
    }, 500);
  },

  onTabChange(e: any) {
    const { key } = e.currentTarget.dataset;
    this.setData({ activeTab: key });
  },

  onItemTap(e: any) {
    const { id, type } = e.currentTarget.dataset;
    if (type === 'PURCHASE') {
      wx.navigateTo({ url: `/pages/purchase/detail?id=${id}` });
    } else {
      wx.navigateTo({ url: `/pages/sales/detail?id=${id}` });
    }
  },

  onApprove(e: any) {
    const { id, type } = e.currentTarget.dataset;
    wx.showModal({
      title: '确认审批',
      content: '确定通过此审批单吗？',
      success: (res: any) => {
        if (res.confirm) {
          wx.showToast({ title: '审批已通过', icon: 'success' });
        }
      }
    });
  },

  onReject(e: any) {
    const { id, type } = e.currentTarget.dataset;
    wx.showModal({
      title: '确认拒绝',
      content: '确定拒绝此审批单吗？',
      success: (res: any) => {
        if (res.confirm) {
          wx.showToast({ title: '已拒绝', icon: 'success' });
        }
      }
    });
  },
});
