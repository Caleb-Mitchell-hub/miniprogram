Page({
  data: {},

  onLoad() {
    const app = getApp();
    const hasPermissions = Array.isArray(app.globalData.permissions) && app.globalData.permissions.length > 0;
    if (!hasPermissions) {
      app.loadUserPermissions().then(() => {
        this.syncPermissions();
        this.loadData();
      });
    } else {
      this.syncPermissions();
      this.loadData();
    }
  },

  syncPermissions() {
    const app = getApp();
    const permissions = app.globalData.permissions || [];
    const isTenantAdmin = app.globalData.isTenantAdmin || false;
    console.log('business permissions:', permissions, 'isTenantAdmin:', isTenantAdmin);
    this.setData({ isTenantAdmin, permissions });
  },

  onItemTap(e: any) {
    const { type } = e.currentTarget.dataset;
    switch (type) {
      case 'purchase_list':
        wx.navigateTo({ url: '/pkg-purchase/pages/purchase/list' });
        break;
      case 'purchase_create':
        wx.navigateTo({ url: '/pkg-purchase/pages/purchase/create' });
        break;
      case 'sales_list':
        wx.navigateTo({ url: '/pkg-sales/pages/sales/list' });
        break;
      case 'sales_create':
        wx.navigateTo({ url: '/pkg-sales/pages/sales/create' });
        break;
      case 'inventory':
        wx.navigateTo({ url: '/pkg-inventory/pages/inventory/index' });
        break;
      case 'product':
        wx.navigateTo({ url: '/pkg-system/pages/product/search' });
        break;
      case 'transfer_list':
        wx.navigateTo({ url: '/pkg-system/pages/transfer/list' });
        break;
      case 'transfer_create':
        wx.navigateTo({ url: '/pkg-system/pages/transfer/create' });
        break;
      case 'expense':
        wx.showToast({ title: '费用报销开发中', icon: 'none' });
        break;
      case 'transfer':
        wx.showToast({ title: '转账付款开发中', icon: 'none' });
        break;
      case 'report':
        wx.navigateTo({ url: '/pkg-system/pages/report/center' });
        break;
      default:
        wx.showToast({ title: '功能开发中', icon: 'none' });
    }
  },

  onQuickAction(e: any) {
    const { type } = e.currentTarget.dataset;
    switch (type) {
      case 'purchase':
        wx.navigateTo({ url: '/pkg-purchase/pages/purchase/create' });
        break;
      case 'sales':
        wx.navigateTo({ url: '/pkg-sales/pages/sales/create' });
        break;
      case 'inventory':
        wx.navigateTo({ url: '/pkg-inventory/pages/inventory/index' });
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