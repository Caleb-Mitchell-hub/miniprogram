/**
 * app.ts
 * 应用入口
 */

App<IAppOption>({
  globalData: {
    baseUrl: 'http://172.177.3.47:8080',
    token: '',
    userInfo: null,
    tenantId: null,
  },

  onLaunch() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    const tenantId = wx.getStorageSync('tenantId');

    if (token && userInfo) {
      this.globalData.token = token;
      this.globalData.userInfo = userInfo;
      this.globalData.tenantId = tenantId;
    }
  },

  checkLogin(): boolean {
    return !!this.globalData.token;
  },

  getUserInfo(): any {
    return this.globalData.userInfo;
  },

  logout() {
    this.globalData.token = '';
    this.globalData.userInfo = null;
    this.globalData.tenantId = null;
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('tenantId');
  },
});
