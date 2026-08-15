/**
 * 我的页面
 */
Page({
  data: {
    userInfo: {
      realName: '张三',
      username: 'admin',
      phone: '138****8000',
      roleName: '系统管理员',
      companyName: 'WMS进销存系统',
      isVip: false,
    } as any,
    accountCount: 8,
  },

  onLoad() {
    this.loadUserInfo();
  },

  onShow() {
    this.loadUserInfo();
  },

  loadUserInfo() {
    const storageUser = wx.getStorageSync('userInfo');
    if (storageUser) {
      this.setData({
        'userInfo.realName': storageUser.realName || storageUser.username || '用户',
      });
    }
  },

  goToAccount() {
    wx.showToast({ title: '账户管理功能开发中', icon: 'none' });
  },

  goToSettings() {
    wx.navigateTo({ url: '/pages/mine/settings' });
  },

  goToHelp() {
    wx.showToast({ title: '帮助中心功能开发中', icon: 'none' });
  },

  onEditProfile() {
    wx.showToast({ title: '编辑资料功能开发中', icon: 'none' });
  },

  onMenuTap(e: any) {
    const { type } = e.currentTarget.dataset;
    switch (type) {
      case 'all_orders':
        wx.showToast({ title: '全部订单功能开发中', icon: 'none' });
        break;
      case 'report':
        wx.navigateTo({ url: '/pkg-system/pages/report/center' });
        break;
      case 'product':
        wx.navigateTo({ url: '/pkg-system/pages/product/search' });
        break;
      case 'inventory':
        wx.navigateTo({ url: '/pkg-inventory/pages/inventory/index' });
        break;
      case 'accounts':
        wx.showToast({ title: '账户管理功能开发中', icon: 'none' });
        break;
      case 'expense':
        wx.showToast({ title: '费用报销功能开发中', icon: 'none' });
        break;
      case 'transfer':
        wx.showToast({ title: '转账付款功能开发中', icon: 'none' });
        break;
      case 'settings':
        wx.navigateTo({ url: '/pages/mine/settings' });
        break;
      case 'help':
        wx.showToast({ title: '帮助与反馈功能开发中', icon: 'none' });
        break;
      case 'about':
        wx.showToast({ title: '关于我们功能开发中', icon: 'none' });
        break;
      case 'theme':
        wx.showToast({ title: '主题设置功能开发中', icon: 'none' });
        break;
      default:
        wx.showToast({ title: '功能开发中', icon: 'none' });
    }
  },

  onLogout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res: any) => {
        if (res.confirm) {
          // 只清除登录信息，保留记住密码
          wx.removeStorageSync('token');
          wx.removeStorageSync('userInfo');
          wx.removeStorageSync('tenantId');
          // 调用app的logout也清除globalData
          const app = getApp<IAppOption>();
          app.logout();
          wx.reLaunch({ url: '/pages/login/index' });
        }
      }
    });
  },
});