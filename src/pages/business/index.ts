Page({
  data: {},

  onItemTap(e: any) {
    const { type } = e.currentTarget.dataset;
    switch (type) {
      case 'purchase_list':
        wx.navigateTo({ url: '/pages/purchase/list' });
        break;
      case 'purchase_create':
        wx.navigateTo({ url: '/pages/purchase/create' });
        break;
      case 'sales_list':
        wx.navigateTo({ url: '/pages/sales/list' });
        break;
      case 'sales_create':
        wx.navigateTo({ url: '/pages/sales/create' });
        break;
      case 'inventory':
        wx.switchTab({ url: '/pages/inventory/index' });
        break;
      case 'product':
        wx.navigateTo({ url: '/pages/product/search' });
        break;
      case 'transfer_list':
        wx.navigateTo({ url: '/pages/transfer/list' });
        break;
      case 'transfer_create':
        wx.navigateTo({ url: '/pages/transfer/create' });
        break;
      case 'expense':
        wx.showToast({ title: '费用报销开发中', icon: 'none' });
        break;
      case 'transfer':
        wx.showToast({ title: '转账付款开发中', icon: 'none' });
        break;
      case 'report':
        wx.navigateTo({ url: '/pages/report/index' });
        break;
      default:
        wx.showToast({ title: '功能开发中', icon: 'none' });
    }
  },

  onQuickAction(e: any) {
    const { type } = e.currentTarget.dataset;
    switch (type) {
      case 'purchase':
        wx.navigateTo({ url: '/pages/purchase/create' });
        break;
      case 'sales':
        wx.navigateTo({ url: '/pages/sales/create' });
        break;
      case 'inventory':
        wx.switchTab({ url: '/pages/inventory/index' });
        break;
      case 'scan':
        wx.scanCode({
          success: (res) => {
            wx.showToast({ title: '扫码功能开发中', icon: 'none' });
          }
        });
        break;
    }
  },

  onAIClick() {
    wx.showToast({ title: 'AI助手开发中，敬请期待', icon: 'none' });
  },
});
