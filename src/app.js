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

    // 内网地址（模拟器 / 同局域网真机调试用）
    INTERNAL_URL: 'http://10.126.68.69:8090',

    // 公网地址（真机调试/正式版 - 需要内网穿透）
    EXTERNAL_URL: 'http://112.74.98.147:8090',

    // 当前使用的API地址（根据DEBUG自动选择）
    baseUrl: 'http://10.126.68.69:8090',

    token: '',
    userInfo: null,
    tenantId: null,

    // 日志输出方法（根据DEBUG模式控制）
    log: function() {
      if (this.DEBUG) {
        console.log.apply(console, arguments);
      }
    },
    permissions: [],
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
    this.globalData.log('=== onLaunch userInfo ===', JSON.stringify(userInfo, null, 2));

    if (token && userInfo) {
      this.globalData.token = token;
      this.globalData.userInfo = userInfo;
      this.globalData.tenantId = tenantId;
      this.initUserRole(userInfo);
      this.loadUserPermissions();
    }
  },

  initUserRole: function(userInfo) {
    if (!userInfo) return Promise.resolve();
    this.globalData.isTenantAdmin = userInfo.isTenantAdmin === true || userInfo.role === 'TENANT_ADMIN';
    this.globalData.isSystemAdmin = userInfo.role === 'SYSTEM_ADMIN';
    this.globalData.log('=== initUserRole ===', userInfo.role, this.globalData.isTenantAdmin);
    return Promise.resolve();
  },

  loadUserPermissions: function() {
    var self = this;
    return new Promise(function(resolve) {
      var api = require('./services/api');
      api.getCurrentUserPermissions().then(function(res) {
        self.globalData.log('=== loadUserPermissions ===', res);
        // 后端返回 Set<String>，需要转换为数组
        self.globalData.permissions = Array.isArray(res) ? res : (res ? Array.from(res) : []);
        resolve();
      }).catch(function(err) {
        self.globalData.log('获取权限失败', err);
        self.globalData.permissions = [];
        resolve();
      });
    });
  },

  hasPermission: function(permCode) {
    // 租户管理员拥有所有权限（由后端控制）
    if (this.globalData.isTenantAdmin) return true;
    // 普通用户检查权限列表
    return this.globalData.permissions.includes(permCode);
  },

  // 检查是否有指定模块的查看权限（用于业务卡片显示控制）
  // 注意：此方法仅控制UI显示，后端API也应做权限校验
  hasModulePermission: function(moduleCode) {
    // 租户管理员显示所有业务模块
    if (this.globalData.isTenantAdmin) return true;
    // 普通用户根据实际权限显示
    return this.globalData.permissions.includes(moduleCode);
  },

  // 刷新用户权限（用于调试）
  refreshPermissions: function() {
    var self = this;
    return new Promise(function(resolve, reject) {
      var api = require('./services/api');
      api.getCurrentUserPermissions().then(function(res) {
        self.globalData.log('=== refreshPermissions ===', res);
        self.globalData.permissions = Array.isArray(res) ? res : (res ? Array.from(res) : []);
        resolve(self.globalData.permissions);
      }).catch(function(err) {
        self.globalData.log('刷新权限失败', err);
        reject(err);
      });
    });
  },

  // ==================== 单据操作按钮公共方法 ====================
  // 判断是否显示编辑按钮（仅草稿状态显示）
  canEdit: function(status) {
    return status === 'DRAFT';
  },

  // 判断是否显示删除按钮（仅草稿状态显示）
  canDelete: function(status) {
    return status === 'DRAFT';
  },

  // 判断是否显示提交按钮（仅草稿状态显示）
  canSubmit: function(status) {
    return status === 'DRAFT';
  },

  // 判断是否显示收回按钮（仅已提交状态显示）
  canWithdraw: function(status) {
    return status === 'CONFIRMED';
  },

  // 判断是否显示底部操作栏（草稿和已提交状态显示）
  showActionBar: function(status) {
    return status === 'DRAFT' || status === 'CONFIRMED';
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
    this.globalData.permissions = [];
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('tenantId');
    // 清理消息 tab 角标
    wx.removeTabBarBadge({ index: 1 });
  },

  // ==================== TabBar 角标 ====================
  // 更新"消息" tab 的未读角标
  // total === 0 时移除角标；>99 显示 99+
  updateMessageBadge: function(total) {
    if (typeof total !== 'number' || total <= 0) {
      wx.removeTabBarBadge({ index: 1 });
      return;
    }
    var text = total > 99 ? '99+' : String(total);
    wx.setTabBarBadge({
      index: 1,
      text: text,
    });
  },
});
