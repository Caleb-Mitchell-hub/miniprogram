/**
 * 登录页面逻辑
 */
import { login, loginByPhone, getTenants } from '../../services/api';

interface Tenant {
    id: number;
    tenantName: string;
    tenantCode: string;
    status: number;
}

Page({
    data: {
        loading: false,
        // 登录进度状态
        loginStatus: '', // '' | 'loading' | 'success' | 'error'
        loginProgress: 0,
        // 登录方式
        loginTab: 'phone',
        // 租户相关
        showTenantDropdown: false,
        tenantKeyword: '',
        tenants: [] as Tenant[],
        filteredTenants: [] as Tenant[],
        selectedTenant: null as Tenant | null,
        selectedTenantId: null as number | null,
        // 账号密码
        username: '',
        password: '',
        // 手机号
        phone: '',
        // 记住密码
        rememberChecked: false,
    },

    onLoad() {
        this.loadSavedCredentials();
    },

    // 加载保存的账号密码
    loadSavedCredentials() {
        const saved = wx.getStorageSync('login_remember');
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
    switchLoginTab(e: any) {
        const tab = e.currentTarget.dataset.tab;
        this.setData({ loginTab: tab });
    },

    // 打开租户下拉
    openTenantDropdown() {
        this.setData({
            showTenantDropdown: true,
            tenantKeyword: '',
            filteredTenants: [],
        });
    },

    // 加载租户列表
    loadTenants(keyword: string) {
        getTenants(keyword || '').then((data: any) => {
            if (data && Array.isArray(data)) {
                this.setData({
                    tenants: data,
                    filteredTenants: data,
                });
            }
        }).catch((err: any) => {
            console.error('加载租户列表失败', err);
        });
    },

    // 租户搜索输入
    onTenantSearchInput(e: any) {
        const keyword = e.detail.value;
        this.setData({ tenantKeyword: keyword });
        if (!keyword.trim()) {
            this.setData({ filteredTenants: [] });
            return;
        }
        getTenants(keyword).then((data: any) => {
            if (data && Array.isArray(data)) {
                this.setData({ filteredTenants: data });
            }
        }).catch((err: any) => {
            console.error('搜索租户失败', err);
        });
    },

    // 选择租户
    onTenantSelect(e: any) {
        const item = e.currentTarget.dataset.item;
        this.setData({
            selectedTenant: item,
            selectedTenantId: item.id,
            showTenantDropdown: false,
            tenantKeyword: '',
        });
    },

    // 账号输入
    onUsernameInput(e: any) {
        this.setData({ username: e.detail.value });
    },

    // 手机号输入
    onPhoneInput(e: any) {
        this.setData({ phone: e.detail.value });
    },

    // 密码输入
    onPasswordInput(e: any) {
        this.setData({ password: e.detail.value });
    },

    // 记住密码
    onRememberTap() {
        this.setData({ rememberChecked: !this.data.rememberChecked });
    },

    // 登录
    handleLogin() {
        const { loginTab, password } = this.data;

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
            const tenant = this.data.selectedTenant;
            const username = this.data.username;

            if (!tenant) {
                this.showLoginError('请选择租户');
                return;
            }
            if (!username.trim()) {
                this.showLoginError('请输入账号');
                return;
            }

            login(username, password, tenant.id)
                .then(this.handleLoginSuccess)
                .catch((err) => this.handleLoginError(err));
        } else {
            // 手机号登录
            const phone = this.data.phone;
            if (!phone.trim()) {
                this.showLoginError('请输入手机号');
                return;
            }

            loginByPhone(phone, password)
                .then(this.handleLoginSuccess)
                .catch((err) => this.handleLoginError(err));
        }
    },

    // 开始登录进度条动画（2秒线性，人物从0推到90）
    startLoginProgress() {
        const totalDuration = 2000; // 总时长2秒
        const startTime = Date.now();
        this.loginStartTime = startTime;
        this.setData({ loginStatus: 'loading', loginProgress: 0 });

        const interval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(90, (elapsed / totalDuration) * 90);
            this.setData({ loginProgress: progress });
            if (elapsed >= totalDuration) {
                clearInterval(interval);
            }
        }, 50);
        this.loginProgressInterval = interval;
    },

    // 停止进度条
    stopLoginProgress() {
        if (this.loginProgressInterval) {
            clearInterval(this.loginProgressInterval);
            this.loginProgressInterval = null;
        }
    },

    // 显示登录错误
    showLoginError(message: string) {
        this.stopLoginProgress();
        this.setData({ loginStatus: 'error', loginProgress: 0 });
        setTimeout(() => {
            this.setData({ loginStatus: '', loginProgress: 0 });
        }, 2000);
        wx.showToast({ title: message, icon: 'none' });
    },

    // 登录成功处理
    handleLoginSuccess = (res: any) => {
        const self = this;
        self.stopLoginProgress();

        // 人物冲刺到右侧消失
        self.setData({ loginStatus: 'success', loginProgress: 100 });

        // 确保总登录动画至少2秒
        const elapsed = self.loginStartTime ? Date.now() - self.loginStartTime : 2000;
        const remaining = Math.max(600, 2000 - elapsed);

        const token = res.token || res.accessToken;
        const userInfo = res.user || res.userInfo;
        const tenantId = userInfo ? userInfo.tenantId : (res.tenantId || self.data.selectedTenant?.id);

        // 保存登录信息
        wx.setStorageSync('token', token);
        wx.setStorageSync('userInfo', userInfo);
        wx.setStorageSync('tenantId', tenantId);

        // 记住账号密码
        if (self.data.rememberChecked) {
            wx.setStorageSync('login_remember', {
                username: self.data.username,
                password: self.data.password,
                phone: self.data.phone,
                tenant: self.data.selectedTenant,
                rememberChecked: true,
                loginTab: self.data.loginTab,
            });
        } else {
            wx.removeStorageSync('login_remember');
        }

        // 更新全局数据
        const app = getApp<IAppOption>();
        app.globalData.token = token;
        app.globalData.userInfo = userInfo;
        app.globalData.tenantId = tenantId;
        // 初始化用户角色权限
        app.initUserRole(userInfo);

        // 冲刺动画结束后跳转首页
        setTimeout(() => {
            app.loadUserPermissions().then(() => {
                wx.switchTab({ url: '/pages/index/index' });
            });
        }, remaining);
    },

    // 登录失败处理
    handleLoginError = (err: any) => {
        const self = this;
        self.stopLoginProgress();
        self.setData({ loginStatus: 'error', loginProgress: 0 });
        setTimeout(() => {
            self.setData({ loginStatus: '', loginProgress: 0 });
        }, 2000);
        wx.showToast({ title: err.message || '登录失败', icon: 'none' });
    };
});
