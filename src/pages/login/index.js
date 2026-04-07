"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../services/api');
Page({
    data: {
        loading: false,
        // 登录方式
        loginTab: 'phone',
        // 租户相关
        showTenantDropdown: false,
        tenantKeyword: '',
        tenants: [],
        filteredTenants: [],
        selectedTenant: null,
        selectedTenantId: null,
        // 账号密码
        username: '',
        password: '',
        // 手机号
        phone: '',
        // 记住密码
        rememberChecked: false,
    },
    onLoad: function () {
        this.loadSavedCredentials();
    },
    // 加载保存的账号密码
    loadSavedCredentials: function () {
        var saved = wx.getStorageSync('login_remember');
        if (saved) {
            this.setData({
                username: saved.username || '',
                password: saved.password || '',
                phone: saved.phone || '',
                selectedTenant: saved.tenant || null,
                selectedTenantId: saved.tenant ? saved.tenant.id : null,
                rememberChecked: saved.rememberChecked || false,
                loginTab: saved.loginTab || 'phone',
            });
        }
    },
    // 切换登录方式
    switchLoginTab: function (e) {
        var tab = e.currentTarget.dataset.tab;
        this.setData({ loginTab: tab });
    },
    // 打开租户下拉（必须搜索才能选）
    openTenantDropdown: function () {
        this.setData({
            showTenantDropdown: true,
            tenantKeyword: '',
            filteredTenants: [],
        });
    },
    // 加载租户列表
    loadTenants: function (keyword) {
        var _this = this;
        api_1.getTenants(keyword || '').then(function (data) {
            if (data && Array.isArray(data)) {
                _this.setData({
                    tenants: data,
                    filteredTenants: data,
                });
            }
        }).catch(function (err) {
            console.error('加载租户列表失败', err);
        });
    },
    // 租户搜索输入
    onTenantSearchInput: function (e) {
        var _this = this;
        var keyword = e.detail.value;
        this.setData({ tenantKeyword: keyword });
        if (!keyword.trim()) {
            this.setData({ filteredTenants: [] });
            return;
        }
        // 直接调用API搜索
        api_1.getTenants(keyword).then(function (data) {
            if (data && Array.isArray(data)) {
                _this.setData({ filteredTenants: data });
            }
        }).catch(function (err) {
            console.error('搜索租户失败', err);
        });
    },
    // 选择租户
    onTenantSelect: function (e) {
        var item = e.currentTarget.dataset.item;
        this.setData({
            selectedTenant: item,
            selectedTenantId: item.id,
            showTenantDropdown: false,
            tenantKeyword: '',
        });
    },
    // 账号输入
    onUsernameInput: function (e) {
        this.setData({ username: e.detail.value });
    },
    // 手机号输入
    onPhoneInput: function (e) {
        this.setData({ phone: e.detail.value });
    },
    // 密码输入
    onPasswordInput: function (e) {
        this.setData({ password: e.detail.value });
    },
    // 记住密码
    onRememberTap: function () {
        this.setData({ rememberChecked: !this.data.rememberChecked });
    },
    // 登录
    handleLogin: function () {
        var _this = this;
        var loginTab = this.data.loginTab;
        var password = this.data.password;
        var rememberChecked = this.data.rememberChecked;

        // 密码验证
        if (!password.trim()) {
            wx.showToast({ title: '请输入密码', icon: 'none' });
            return;
        }
        if (password.length < 6) {
            wx.showToast({ title: '密码至少6位', icon: 'none' });
            return;
        }

        this.setData({ loading: true });

        if (loginTab === 'tenant') {
            // 租户登录
            var tenant = this.data.selectedTenant;
            var username = this.data.username;

            if (!tenant) {
                wx.showToast({ title: '请选择租户', icon: 'none' });
                this.setData({ loading: false });
                return;
            }
            if (!username.trim()) {
                wx.showToast({ title: '请输入账号', icon: 'none' });
                this.setData({ loading: false });
                return;
            }

            api_1.login(username, password, tenant.id)
                .then(this.handleLoginSuccess)
                .catch(this.handleLoginError)
                .finally(function () {
                    _this.setData({ loading: false });
                });
        } else {
            // 手机号登录
            var phone = this.data.phone;
            if (!phone.trim()) {
                wx.showToast({ title: '请输入手机号', icon: 'none' });
                this.setData({ loading: false });
                return;
            }

            api_1.loginByPhone(phone, password)
                .then(this.handleLoginSuccess)
                .catch(this.handleLoginError)
                .finally(function () {
                    _this.setData({ loading: false });
                });
        }
    },
    // 登录成功处理
    handleLoginSuccess: function (res) {
        var token = res.token || res.accessToken;
        var userInfo = res.user || res.userInfo;
        var tenantId = userInfo ? userInfo.tenantId : (res.tenantId || this.data.selectedTenant?.id);

        // 保存登录信息
        wx.setStorageSync('token', token);
        wx.setStorageSync('userInfo', userInfo);
        wx.setStorageSync('tenantId', tenantId);

        // 记住账号密码
        if (this.data.rememberChecked) {
            wx.setStorageSync('login_remember', {
                username: this.data.username,
                password: this.data.password,
                phone: this.data.phone,
                tenant: this.data.selectedTenant,
                rememberChecked: true,
                loginTab: this.data.loginTab,
            });
        } else {
            wx.removeStorageSync('login_remember');
        }

        // 更新全局数据
        var app = getApp();
        app.globalData.token = token;
        app.globalData.userInfo = userInfo;
        app.globalData.tenantId = tenantId;

        wx.showToast({ title: '登录成功', icon: 'success' });
        setTimeout(function () {
            wx.switchTab({ url: '/pages/index/index' });
        }, 1000);
    },
    // 登录失败处理
    handleLoginError: function (err) {
        wx.showToast({ title: err.message || '登录失败', icon: 'none' });
    },
});
