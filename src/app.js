/**
 * app.js
 * 应用入口
 */

App({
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

  checkLogin: function() {
    return !!this.globalData.token;
  },

  getUserInfo: function() {
    return this.globalData.userInfo;
  },

  logout: function() {
    this.globalData.token = '';
    this.globalData.userInfo = null;
    this.globalData.tenantId = null;
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('tenantId');
  },
});
