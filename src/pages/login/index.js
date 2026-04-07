"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 登录页面逻辑
 */
const { login } = require('../../services/api');

Page({
    data: {
        username: '',
        password: '',
        loading: false,
    },
    // 账号输入
    onUsernameInput(e) {
        this.setData({ username: e.detail.value });
    },
    // 密码输入
    onPasswordInput(e) {
        this.setData({ password: e.detail.value });
    },
    // 账号密码登录
    handleLogin() {
        const { username, password } = this.data;

        // 表单验证
        if (!username.trim()) {
            wx.showToast({ title: '请输入账号', icon: 'none' });
            return;
        }
        if (!password.trim()) {
            wx.showToast({ title: '请输入密码', icon: 'none' });
            return;
        }
        if (password.length < 6) {
            wx.showToast({ title: '密码至少6位', icon: 'none' });
            return;
        }

        this.setData({ loading: true });

        // 调用后端登录API
        login(username, password)
            .then((res) => {
                // 保存登录信息 (后端返回: accessToken, userInfo)
                const token = res.accessToken || res.token;
                const userInfo = res.userInfo || res.user;
                const tenantId = userInfo?.tenantId || res.tenantId;

                wx.setStorageSync('token', token);
                wx.setStorageSync('userInfo', userInfo);
                wx.setStorageSync('tenantId', tenantId);

                // 更新全局数据
                const app = getApp();
                app.globalData.token = token;
                app.globalData.userInfo = userInfo;
                app.globalData.tenantId = tenantId;

                wx.showToast({ title: '登录成功', icon: 'success' });

                // 跳转首页
                setTimeout(() => {
                    wx.switchTab({ url: '/pages/index/index' });
                }, 1000);
            })
            .catch((err) => {
                wx.showToast({ title: err.message || '登录失败', icon: 'none' });
            })
            .finally(() => {
                this.setData({ loading: false });
            });
    },
    // 微信登录
    handleWechatLogin() {
        wx.showToast({ title: '微信登录开发中', icon: 'none' });
    },
});
