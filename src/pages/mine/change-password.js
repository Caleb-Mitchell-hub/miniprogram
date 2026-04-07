"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        form: {
            oldPassword: '',
            newPassword: '',
            confirmPassword: '',
        }
    },

    onBack: function() { wx.navigateBack(); },

    onOldPasswordInput: function(e) { this.setData({ 'form.oldPassword': e.detail.value }); },
    onNewPasswordInput: function(e) { this.setData({ 'form.newPassword': e.detail.value }); },
    onConfirmPasswordInput: function(e) { this.setData({ 'form.confirmPassword': e.detail.value }); },

    onSubmit: function() {
        const { oldPassword, newPassword, confirmPassword } = this.data.form;
        if (!oldPassword) { wx.showToast({ title: '请输入当前密码', icon: 'none' }); return; }
        if (!newPassword || newPassword.length < 8) { wx.showToast({ title: '新密码至少8位', icon: 'none' }); return; }
        if (newPassword !== confirmPassword) { wx.showToast({ title: '两次密码不一致', icon: 'none' }); return; }
        
        wx.showLoading({ title: '修改中...' });
        setTimeout(() => {
            wx.hideLoading();
            wx.showToast({ title: '密码修改成功', icon: 'success' });
            setTimeout(() => { wx.navigateBack(); }, 1500);
        }, 1000);
    },
});