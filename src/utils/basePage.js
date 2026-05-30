"use strict";
/**
 * 页面公共方法混入
 * 用于减少页面间重复代码
 */

var toast = require('./toast');

var app;
function getAppInstance() {
    if (!app) {
        app = getApp();
    }
    return app;
}

module.exports = {
    data: {
        // 公共分页数据
        page: 1,
        pageSize: 20,
        hasMore: true,
        loading: false,
    },

    /**
     * 显示加载中
     */
    showLoading: function(title) {
        toast.loading(title || '加载中');
    },

    /**
     * 隐藏加载
     */
    hideLoading: function() {
        toast.hideLoading();
    },

    /**
     * 显示成功消息
     */
    showSuccess: function(title, duration) {
        toast.success(title, duration);
    },

    /**
     * 显示错误消息
     */
    showError: function(title, duration) {
        toast.error(title || '操作失败', duration);
    },

    /**
     * 统一错误处理
     */
    handleError: function(error, defaultMsg) {
        toast.handleError(error, defaultMsg || '请求失败');
    },

    /**
     * 检查登录状态
     */
    checkLogin: function() {
        var appInstance = getAppInstance();
        if (!appInstance.checkLogin()) {
            wx.reLaunch({ url: '/pages/login/index' });
            return false;
        }
        return true;
    },

    /**
     * 重置分页状态
     */
    resetPagination: function() {
        this.setData({
            page: 1,
            hasMore: true,
        });
    },

    /**
     * 下一页
     */
    nextPage: function() {
        this.setData({
            page: this.data.page + 1,
        });
    },

    /**
     * 判断是否还有更多数据
     */
    setNoMore: function() {
        this.setData({
            hasMore: false,
        });
    },

    /**
     * 保存当前页面状态到globalData
     */
    saveState: function(key, data) {
        var appInstance = getAppInstance();
        if (!appInstance.globalData.pageState) {
            appInstance.globalData.pageState = {};
        }
        appInstance.globalData.pageState[key] = data;
    },

    /**
     * 获取页面保存的状态
     */
    getState: function(key) {
        var appInstance = getAppInstance();
        if (appInstance.globalData.pageState) {
            return appInstance.globalData.pageState[key];
        }
        return null;
    },

    /**
     * 格式化金额为千分位
     */
    formatAmount: function(amount) {
        var num = Number(amount) || 0;
        return num > 0 ? num.toLocaleString('zh-CN') : '0';
    },

    /**
     * 获取用户权限
     */
    getPermissions: function() {
        var appInstance = getAppInstance();
        return appInstance.globalData.permissions || [];
    },

    /**
     * 检查是否有指定权限
     */
    hasPermission: function(permCode) {
        var appInstance = getAppInstance();
        return appInstance.hasPermission(permCode);
    },

    /**
     * 获取当前用户信息
     */
    getUserInfo: function() {
        var appInstance = getAppInstance();
        return appInstance.globalData.userInfo;
    },

    /**
     * 获取当前租户ID
     */
    getTenantId: function() {
        var appInstance = getAppInstance();
        return appInstance.globalData.tenantId;
    },

    /**
     * 通用跳转方法
     */
    navigateTo: function(url, params) {
        if (params) {
            var query = Object.keys(params)
                .map(function(key) {
                    return key + '=' + encodeURIComponent(params[key]);
                })
                .join('&');
            url = url + '?' + query;
        }
        wx.navigateTo({ url: url });
    },

    /**
     * 返回上一页
     */
    goBack: function(delta) {
        wx.navigateBack({ delta: delta || 1 });
    },
};