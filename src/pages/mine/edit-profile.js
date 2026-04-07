"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        form: {
            avatar: '',
            avatarText: '张',
            realName: '张三',
            username: 'admin',
            gender: '',
            birthday: '',
            phone: '138****8888',
            email: 'zhangsan@example.com',
            department: '销售部',
            position: '销售经理',
        },
        genders: ['男', '女', '保密'],
        genderIndex: 2,
    },

    onLoad: function() {
        this.loadData();
    },

    loadData: function() {
        const userInfo = wx.getStorageSync('userInfo') || {};
        this.setData({
            'form.realName': userInfo.realName || '张三',
            'form.username': userInfo.username || 'admin',
            'form.gender': userInfo.gender || '',
            'form.birthday': userInfo.birthday || '',
            'form.phone': userInfo.phone || '138****8888',
            'form.email': userInfo.email || '',
            'form.department': userInfo.department || '',
            'form.position': userInfo.position || '',
            'form.avatarText': (userInfo.realName || '张').charAt(0),
        });
    },

    onBack: function() {
        wx.navigateBack();
    },

    onSave: function() {
        wx.showLoading({ title: '保存中...' });
        setTimeout(() => {
            wx.hideLoading();
            wx.showToast({ title: '保存成功', icon: 'success' });
            setTimeout(() => {
                wx.navigateBack();
            }, 1500);
        }, 1000);
    },

    onNameInput: function(e) {
        this.setData({ 'form.realName': e.detail.value });
    },

    onUsernameInput: function(e) {
        this.setData({ 'form.username': e.detail.value });
    },

    onGenderChange: function(e) {
        const index = e.detail.value;
        this.setData({
            genderIndex: index,
            'form.gender': this.data.genders[index]
        });
    },

    onBirthdayChange: function(e) {
        this.setData({ 'form.birthday': e.detail.value });
    },

    onPhoneInput: function(e) {
        this.setData({ 'form.phone': e.detail.value });
    },

    onVerifyPhone: function() {
        wx.showToast({ title: '验证功能开发中', icon: 'none' });
    },

    onEmailInput: function(e) {
        this.setData({ 'form.email': e.detail.value });
    },

    onDeptInput: function(e) {
        this.setData({ 'form.department': e.detail.value });
    },

    onPositionInput: function(e) {
        this.setData({ 'form.position': e.detail.value });
    },
});