/**
 * app.ts
 * 应用入口
 *
 * 所有环境配置（端口、URL、DEBUG 开关）统一从 config/env 读取，
 * 不再在多个文件中重复硬编码（参见 docs/DEBUG_2026-07-03_端口修正与销售列表Bug.md）
 */

import { ENV_CONFIG } from './config/env';

App<IAppOption>({
  globalData: {
    // ==================== 环境配置（来源：src/config/env.ts） ====================
    DEBUG: ENV_CONFIG.DEBUG,
    INTERNAL_URL: ENV_CONFIG.INTERNAL_URL,
    EXTERNAL_URL: ENV_CONFIG.EXTERNAL_URL,
    baseUrl: ENV_CONFIG.baseUrl,

    token: '',
    userInfo: null,
    tenantId: null,
    // ==================== 权限相关 ====================
    isTenantAdmin: false,  // 租户管理员
    isSystemAdmin: false,  // 系统管理员（区别于普通用户，可看账户）
    permissions: [] as string[],  // 用户权限编码列表（按钮级）
  },

  onLaunch() {
    // 根据DEBUG模式刷新API地址（来源：src/config/env）
    this.globalData.baseUrl = this.globalData.DEBUG
      ? this.globalData.INTERNAL_URL
      : this.globalData.EXTERNAL_URL;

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
