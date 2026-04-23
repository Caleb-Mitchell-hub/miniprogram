/**
 * app.js
 * 应用入口
 */

App({
  globalData: {
    // ==================== 环境配置 ====================
    // DEBUG: true  - 使用内网地址（模拟器调试）
    // DEBUG: false - 使用公网地址（真机调试/正式版）
    DEBUG: true,

    // 内网地址（模拟器调试用）
    INTERNAL_URL: 'http://172.177.3.47:8080',

    // 公网地址（真机调试/正式版 - 需要内网穿透）
    EXTERNAL_URL: 'http://47.94.112.63:8081',

    // 当前使用的API地址（根据DEBUG自动选择）
    baseUrl: 'http://172.177.3.47:8080',

    token: '',
    userInfo: null,
    tenantId: null,
  },

  onLaunch() {
    // 根据DEBUG模式设置API地址
    const baseUrl = this.globalData.DEBUG
      ? this.globalData.INTERNAL_URL
      : this.globalData.EXTERNAL_URL;
    this.globalData.baseUrl = baseUrl;

    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    const tenantId = wx.getStorageSync('tenantId');

    if (token && userInfo) {
      this.globalData.token = token;
      this.globalData.userInfo = userInfo;
      this.globalData.tenantId = tenantId;
      this.initUserRole(userInfo);
    }
  },

  initUserRole: function(userInfo) {
    if (!userInfo) return Promise.resolve();
    this.globalData.isTenantAdmin = userInfo.isTenantAdmin === true || userInfo.role === 'TENANT_ADMIN';
    this.globalData.isSystemAdmin = userInfo.role === 'SYSTEM_ADMIN';
    return this.loadUserPermissions();
  },

  loadUserPermissions: function() {
    var self = this;
    return new Promise(function(resolve) {
      var api = require('./services/api');
      api.getCurrentUserPermissions().then(function(res) {
        self.globalData.permissions = res.permissions || [];
        resolve();
      }).catch(function() {
        self.globalData.permissions = [];
        resolve();
      });
    });
  },

  hasPermission: function(permCode) {
    if (this.globalData.isTenantAdmin) return true;
    return this.globalData.permissions.includes(permCode);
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
