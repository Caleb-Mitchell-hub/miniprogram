"use strict";
/**
 * 统一Toast/Loading提示封装
 * 减少重复的wx.showToast/wx.hideLoading调用
 */

var loadingCount = 0;

module.exports = {
    /**
     * 显示成功提示
     * @param {string} title 提示内容
     * @param {number} duration 显示时长(ms)，默认1500
     */
    success: function(title, duration = 1500) {
        wx.showToast({
            title: title,
            icon: 'success',
            duration: duration,
            mask: true,
        });
    },

    /**
     * 显示失败提示
     * @param {string} title 提示内容
     * @param {number} duration 显示时长(ms)，默认1500
     */
    error: function(title, duration = 1500) {
        wx.showToast({
            title: title,
            icon: 'none',
            duration: duration,
            mask: true,
        });
    },

    /**
     * 显示警告提示
     * @param {string} title 提示内容
     * @param {number} duration 显示时长(ms)，默认1500
     */
    warning: function(title, duration = 1500) {
        wx.showToast({
            title: title,
            icon: 'none',
            duration: duration,
            mask: true,
        });
    },

    /**
     * 显示加载中提示
     * @param {string} title 提示内容，默认"加载中"
     */
    loading: function(title = '加载中') {
        loadingCount++;
        if (loadingCount === 1) {
            wx.showLoading({
                title: title,
                mask: true,
            });
        }
    },

    /**
     * 隐藏加载提示
     */
    hideLoading: function() {
        loadingCount--;
        if (loadingCount <= 0) {
            loadingCount = 0;
            wx.hideLoading();
        }
    },

    /**
     * 显示消息提示（不带图标）
     * @param {string} title 提示内容
     * @param {number} duration 显示时长(ms)，默认1500
     */
    info: function(title, duration = 1500) {
        wx.showToast({
            title: title,
            icon: 'none',
            duration: duration,
            mask: false,
        });
    },

    /**
     * 统一错误处理
     * @param {Error|Object} error 错误对象
     * @param {string} defaultMsg 默认错误消息
     */
    handleError: function(error, defaultMsg = '请求失败') {
        console.error('Error:', error);
        var message = defaultMsg;
        if (error && error.message) {
            message = error.message;
        } else if (error && error.msg) {
            message = error.msg;
        } else if (error && error.errMsg) {
            message = error.errMsg;
        } else if (typeof error === 'string') {
            message = error;
        }
        this.error(message);
    },

    /**
     * 显示成功并跳转
     * @param {string} title 提示内容
     * @param {string} url 跳转地址
     * @param {number} duration 显示时长(ms)，默认1500
     */
    successThenNavigate: function(title, url, duration = 1500) {
        wx.showToast({
            title: title,
            icon: 'success',
            duration: duration,
            mask: true,
            success: function() {
                setTimeout(function() {
                    wx.navigateTo({ url: url });
                }, duration);
            },
        });
    },

    /**
     * 显示成功并返回上一页
     * @param {string} title 提示内容
     * @param {number} duration 显示时长(ms)，默认1500
     */
    successThenBack: function(title, duration = 1500) {
        wx.showToast({
            title: title,
            icon: 'success',
            duration: duration,
            mask: true,
            success: function() {
                setTimeout(function() {
                    wx.navigateBack({ delta: 1 });
                }, duration);
            },
        });
    },
};