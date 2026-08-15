"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../services/api');
Page({
    data: {
        loading: false,
        // 登录进度状态
        loginStatus: '',
        loginProgress: 0,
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
        passwordVisible: false,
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
                password: '',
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
        this.setData({ loginTab: tab, showTenantDropdown: false });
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
            getApp().globalData.log('加载租户列表失败', err);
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
            getApp().globalData.log('搜索租户失败', err);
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
    togglePasswordVisibility: function () {
        this.setData({ passwordVisible: !this.data.passwordVisible });
    },
    closeTenantDropdown: function () {
        this.setData({ showTenantDropdown: false });
    },
    onForgotPassword: function () {
        wx.showModal({
            title: '忘记密码',
            content: '请联系企业管理员重置登录密码。',
            showCancel: false,
        });
    },
    openAgreement: function () {
        wx.navigateTo({ url: '/pages/mine/agreement' });
    },
    openPrivacy: function () {
        wx.navigateTo({ url: '/pages/mine/privacy' });
    },
    // 记住密码
    onRememberTap: function () {
        this.setData({ rememberChecked: !this.data.rememberChecked });
    },
    // 开始登录进度条动画（2秒线性，人物从0推到90）
    startLoginProgress: function () {
        var _this = this;
        var totalDuration = 2000; // 总时长2秒
        var startTime = Date.now();
        _this.loginStartTime = startTime;
        _this.setData({ loginStatus: 'loading', loginProgress: 0 });

        var interval = setInterval(function () {
            var elapsed = Date.now() - startTime;
            var progress = Math.min(90, (elapsed / totalDuration) * 90);
            _this.setData({ loginProgress: progress });
            if (elapsed >= totalDuration) {
                clearInterval(interval);
            }
        }, 50);
        _this.loginProgressInterval = interval;
    },
    // 停止进度条
    stopLoginProgress: function () {
        if (this.loginProgressInterval) {
            clearInterval(this.loginProgressInterval);
            this.loginProgressInterval = null;
        }
    },
    // 显示登录错误
    showLoginError: function (message) {
        this.stopLoginProgress();
        this.setData({ loginStatus: 'error', loginProgress: 0 });
        setTimeout(() => {
            this.setData({ loginStatus: '', loginProgress: 0 });
        }, 2000);
        wx.showToast({ title: message, icon: 'none' });
    },
    // 登录
    handleLogin: function () {
        var _this = this;
        var loginTab = this.data.loginTab;
        var password = this.data.password;

        // 密码验证
        if (!password.trim()) {
            wx.showToast({ title: '请输入密码', icon: 'none' });
            return;
        }
        if (password.length < 6) {
            wx.showToast({ title: '密码至少6位', icon: 'none' });
            return;
        }

        // 开始进度条动画
        this.startLoginProgress();

        if (loginTab === 'tenant') {
            // 租户登录
            var tenant = this.data.selectedTenant;
            var username = this.data.username;

            if (!tenant) {
                this.showLoginError('请选择租户');
                return;
            }
            if (!username.trim()) {
                this.showLoginError('请输入账号');
                return;
            }

            api_1.login(username, password, tenant.id)
                .then((res) => this.handleLoginSuccess(res))
                .catch((err) => this.handleLoginError(err));
        } else {
            // 手机号登录
            var phone = this.data.phone;
            if (!phone.trim()) {
                this.showLoginError('请输入手机号');
                return;
            }

            api_1.loginByPhone(phone, password)
                .then((res) => this.handleLoginSuccess(res))
                .catch((err) => this.handleLoginError(err));
        }
    },
    // 登录成功处理
    handleLoginSuccess: function (res) {
        var self = this;
        self.stopLoginProgress();

        // 人物冲刺到右侧消失
        self.setData({ loginStatus: 'success', loginProgress: 100 });

        // 确保总登录动画至少2秒
        var elapsed = self.loginStartTime ? Date.now() - self.loginStartTime : 2000;
        var remaining = Math.max(600, 2000 - elapsed);

        getApp().globalData.log('=== 登录响应 ===', JSON.stringify(res, null, 2));
        var token = res.token || res.accessToken;
        var userInfo = res.user || res.userInfo;
        var tenantId = userInfo ? userInfo.tenantId : (res.tenantId || self.data.selectedTenant?.id);

        // 保存登录信息
        wx.setStorageSync('token', token);
        wx.setStorageSync('userInfo', userInfo);
        wx.setStorageSync('tenantId', tenantId);

        // 记住账号密码
        if (self.data.rememberChecked) {
            wx.setStorageSync('login_remember', {
                username: self.data.username,
                phone: self.data.phone,
                tenant: self.data.selectedTenant,
                rememberChecked: true,
                loginTab: self.data.loginTab,
            });
        } else {
            wx.removeStorageSync('login_remember');
        }

        // 更新全局数据
        var app = getApp();
        app.globalData.token = token;
        app.globalData.userInfo = userInfo;
        app.globalData.tenantId = tenantId;
        app.initUserRole(userInfo);

        // 冲刺动画结束后跳转首页
        setTimeout(function() {
            app.loadUserPermissions().then(function() {
                wx.switchTab({ url: '/pages/index/index' });
            });
        }, remaining);
    },
    // 登录失败处理
    handleLoginError: function (err) {
        var self = this;
        self.stopLoginProgress();
        self.setData({ loginStatus: 'error', loginProgress: 0 });
        setTimeout(function () {
            self.setData({ loginStatus: '', loginProgress: 0 });
        }, 2000);
        wx.showToast({ title: err.message || '登录失败', icon: 'none' });
    },
});
