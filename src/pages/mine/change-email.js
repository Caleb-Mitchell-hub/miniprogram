"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: { oldEmail: 'zhangsan@example.com', newEmail: '', code: '', codeSent: false, codeText: '获取验证码', countdown: 0 },
    onBack: function() { wx.navigateBack(); },
    onOldEmailInput: function(e) { this.setData({ oldEmail: e.detail.value }); },
    onNewEmailInput: function(e) { this.setData({ newEmail: e.detail.value }); },
    onCodeInput: function(e) { this.setData({ code: e.detail.value }); },
    onSendCode: function() {
        if (this.data.countdown > 0) return;
        this.setData({ codeSent: true, countdown: 60 });
        let countdown = 60;
        const timer = setInterval(() => {
            countdown--;
            this.setData({ codeText: countdown + 's', countdown: countdown });
            if (countdown <= 0) { clearInterval(timer); this.setData({ codeText: '获取验证码', countdown: 0, codeSent: false }); }
        }, 1000);
        wx.showToast({ title: '验证码已发送', icon: 'success' });
    },
    onSubmit: function() {
        if (!this.data.newEmail) { wx.showToast({ title: '请输入新邮箱', icon: 'none' }); return; }
        if (!this.data.code) { wx.showToast({ title: '请输入验证码', icon: 'none' }); return; }
        wx.showLoading({ title: '更换中...' });
        setTimeout(() => { wx.hideLoading(); wx.showToast({ title: '更换成功', icon: 'success' }); setTimeout(() => { wx.navigateBack(); }, 1500); }, 1000);
    },
});