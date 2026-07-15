/**
 * app.ts
 * 应用入口
 */

App<IAppOption>({
  globalData: {
    // ==================== 环境配置 ====================
    // DEBUG: true  - 使用内网地址（模拟器调试）
    // DEBUG: false - 使用公网地址（真机调试/正式版）
    DEBUG: true,

    // 内网地址（模拟器 / 同局域网真机调试用）
    INTERNAL_URL: 'http://172.177.3.43:8093',

    // 公网地址（真机调试/正式版 - 需要内网穿透）
    EXTERNAL_URL: 'http://112.74.98.147:8090',

    // 当前使用的API地址（根据DEBUG自动选择）
    baseUrl: 'http://172.177.3.43:8093',

    token: '',
    userInfo: null,
    tenantId: null,
    // ==================== 权限相关 ====================
    isTenantAdmin: false,  // 租户管理员
    isSystemAdmin: false,  // 系统管理员（区别于普通用户，可看账户）
    permissions: [] as string[],  // 用户权限编码列表（按钮级）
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
      // 初始化权限相关字段
      this.initUserRole(userInfo);
    }
  },

  // 初始化用户角色权限
  initUserRole(userInfo: any) {
    if (!userInfo) return Promise.resolve();
    // 租户管理员判断：isTenantAdmin === true 或 role === 'TENANT_ADMIN'
    this.globalData.isTenantAdmin = userInfo.isTenantAdmin === true || userInfo.role === 'TENANT_ADMIN';
    // 系统管理员判断：role === 'SYSTEM_ADMIN'
    this.globalData.isSystemAdmin = userInfo.role === 'SYSTEM_ADMIN';
    // 加载用户权限
    return this.loadUserPermissions();
  },

  // 加载用户权限列表
  loadUserPermissions(): Promise<void> {
    return new Promise((resolve) => {
      const api = require('./services/api');
      api.getCurrentUserPermissions().then((res: any) => {
        // 后端返回 Set<String>，需要转换为数组
        this.globalData.permissions = Array.isArray(res) ? res : (res ? Array.from(res) : []);
        resolve();
      }).catch(() => {
        this.globalData.permissions = [];
        resolve();
      });
    });
  },

  // 检查用户是否有某个权限
  hasPermission(permCode: string): boolean {
    // 租户管理员拥有所有权限
    if (this.globalData.isTenantAdmin) return true;
    return this.globalData.permissions.includes(permCode);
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
    this.globalData.permissions = [];
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('tenantId');
  },
});
