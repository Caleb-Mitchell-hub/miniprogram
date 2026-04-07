/**
 * 报表中心页面
 */
// import { getInventoryReport, getPurchaseReport, getSalesReport, getFinanceReport } from '../../services/api';

Page({
  data: {
    reportTypes: [
      { key: 'inventory', label: '库存报表', icon: 'inventory', color: '#6366F1' },
      { key: 'purchase', label: '采购统计', icon: 'purchase', color: '#F59E0B' },
      { key: 'sales', label: '销售统计', icon: 'sales', color: '#10B981' },
      { key: 'finance', label: '财务报表', icon: 'money', color: '#EC4899' },
    ] as any[],
    loading: false,
  },

  onLoad() {},

  onShow() {},

  onReportTap(e: any) {
    const { type } = e.currentTarget.dataset;
    wx.showToast({ title: '报表功能开发中', icon: 'none' });
  },
});
