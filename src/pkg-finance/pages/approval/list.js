"use strict";
var constants = require('../../../utils/constants');
var api = require('../../../services/api');

Page({
    data: {
        activeTab: 'pending',
        pendingList: [],
        approvedList: [],
        pendingCount: 0,
        approvedCount: 0,
        todayCount: 0,
        loading: false,
        actionId: null,
        currentDateLabel: '',
        filterBizTypes: [],
        filterBizTypeLabel: '业务类型',
        bizTypeDropdownOpen: false,
        bizTypeOptions: [
            { value: 'SALES', label: '销售订单', checked: false },
            { value: 'PURCHASE', label: '采购订单', checked: false },
            { value: 'SALES_RETURN', label: '销售退货', checked: false },
            { value: 'PURCHASE_REQUISITION', label: '采购申请', checked: false },
            { value: 'STOCK_IN', label: '入库单', checked: false },
            { value: 'STOCK_OUT', label: '出库单', checked: false },
            { value: 'TRANSFER', label: '调拨单', checked: false },
            { value: 'PAYMENT', label: '付款单', checked: false },
            { value: 'RECEIPT', label: '收款单', checked: false },
            { value: 'EXPENSE', label: '报销单', checked: false },
        ],
        filterTime: '',
        timeOptions: [
            { value: '', label: '全部' },
            { value: 'today', label: '今天' },
            { value: '7d', label: '近7天' },
            { value: '30d', label: '近30天' },
        ],
        _pendingAll: [],
        _approvedAll: [],
    },

    onLoad: function() {
        var app = getApp();
        var perms = app.globalData.permissions || [];
        var hasApprovalPerm = app.globalData.isTenantAdmin ||
            perms.indexOf('APPROVAL_ALL') !== -1 ||
            perms.indexOf('APPROVAL_PENDING') !== -1;
        if (!hasApprovalPerm) {
            wx.showToast({ title: '您没有审批权限', icon: 'none' });
            setTimeout(function() { wx.navigateBack(); }, 1500);
            return;
        }
        this.setData({ currentDateLabel: this.formatLedgerDate(new Date()) });
        this.loadData();
    },

    onShow: function() {
        this.loadData();
    },

    onPullDownRefresh: function() {
        var self = this;
        this.loadData().then(function() {
            wx.stopPullDownRefresh();
        }).catch(function() {
            wx.stopPullDownRefresh();
        });
    },

    onTabChange: function(e) {
        var key = e.currentTarget.dataset.key;
        this.setData({ activeTab: key });
    },

    onToggleBizTypeDropdown: function() {
        var opening = !this.data.bizTypeDropdownOpen;
        if (opening) {
            var filterBizTypes = this.data.filterBizTypes;
            var options = this.data.bizTypeOptions.map(function(item) {
                return Object.assign({}, item, { checked: filterBizTypes.indexOf(item.value) >= 0 });
            });
            this.setData({ bizTypeDropdownOpen: true, bizTypeOptions: options });
        } else {
            this.setData({ bizTypeDropdownOpen: false });
        }
    },

    onCloseBizTypeDropdown: function() {
        this.setData({ bizTypeDropdownOpen: false });
    },

    onBizTypeCheck: function(e) {
        var value = e.currentTarget.dataset.value;
        var filterBizTypes = this.data.filterBizTypes.slice();
        var idx = filterBizTypes.indexOf(value);
        if (idx >= 0) {
            filterBizTypes.splice(idx, 1);
        } else {
            filterBizTypes.push(value);
        }
        var label = filterBizTypes.length === 0 ? '业务类型' : '已选' + filterBizTypes.length + '项';
        // 同步更新 bizTypeOptions 中的 checked，确保 checkbox 渲染
        var options = this.data.bizTypeOptions.map(function(item) {
            if (item.value === value) {
                return Object.assign({}, item, { checked: idx < 0 });
            }
            return item;
        });
        this.setData({ filterBizTypes: filterBizTypes, filterBizTypeLabel: label, bizTypeOptions: options });
    },

    onBizTypeSelectAll: function() {
        var options = this.data.bizTypeOptions.map(function(item) {
            return Object.assign({}, item, { checked: false });
        });
        this.setData({ filterBizTypes: [], filterBizTypeLabel: '业务类型', bizTypeOptions: options });
    },

    onBizTypeConfirm: function() {
        this.setData({ bizTypeDropdownOpen: false });
        this.applyFilter();
    },

    onFilterTime: function(e) {
        var time = e.currentTarget.dataset.time;
        this.setData({ filterTime: time });
        this.applyFilter();
    },

    applyFilter: function() {
        var filterBizTypes = this.data.filterBizTypes;
        var filterTime = this.data.filterTime;

        var now = new Date();
        var todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        var timeStart = null;
        if (filterTime === 'today') {
            timeStart = todayStart;
        } else if (filterTime === '7d') {
            timeStart = todayStart - 7 * 24 * 60 * 60 * 1000;
        } else if (filterTime === '30d') {
            timeStart = todayStart - 30 * 24 * 60 * 60 * 1000;
        }

        var filterFn = function(item) {
            if (filterBizTypes.length > 0 && filterBizTypes.indexOf(item.bizType) === -1) return false;
            if (timeStart) {
                if (!item.createdAt) return false;
                var itemTime = new Date(item.createdAt).getTime();
                if (isNaN(itemTime) || itemTime < timeStart) return false;
            }
            return true;
        };

        this.setData({
            pendingList: this.data._pendingAll.filter(filterFn),
            approvedList: this.data._approvedAll.filter(filterFn),
        });
    },

    loadData: function() {
        var self = this;
        this.setData({ loading: true });
        return Promise.all([
            api.getApprovalPending({ page: 1, pageSize: 100 }),
            api.getApprovalDone({ page: 1, pageSize: 100 })
        ]).then(function(res) {
            var pendingData = res[0] || {};
            var approvedData = res[1] || {};
            var _pendingAll = self.normalizeApprovalList(pendingData.records || [], true);
            var _approvedAll = self.normalizeApprovalList(approvedData.records || [], false);
            var todayStr = self.formatDateOnly(new Date());
            var todayCount = _pendingAll.filter(function(item) {
                if (!item.createdAt) return false;
                return self.formatDateOnly(new Date(item.createdAt)) === todayStr;
            }).length;
            self.setData({
                _pendingAll: _pendingAll,
                _approvedAll: _approvedAll,
                pendingCount: pendingData.total || _pendingAll.length,
                approvedCount: approvedData.total || _approvedAll.length,
                todayCount: todayCount,
                loading: false,
                currentDateLabel: self.formatLedgerDate(new Date())
            });
            self.applyFilter();
        }).catch(function(err) {
            console.error('加载审批列表失败', err);
            self.setData({ loading: false });
            wx.showToast({ title: '加载审批列表失败', icon: 'none' });
        });
    },

    normalizeApprovalList: function(list, isPending) {
        return (list || []).map(function(item) {
            var amount = Number(item.amount || 0);
            var creatorName = item.creatorName || item.applicantName || '—';
            return Object.assign({}, item, {
                instanceId: item.instanceId,
                currentNodeId: item.currentNodeId,
                bizId: item.bizId,
                bizType: item.bizType,
                bizTypeText: item.bizTypeText || item.bizType,
                bizNo: item.bizNo || '—',
                amount: isNaN(amount) ? 0 : amount,
                creatorName: creatorName,
                applicantName: item.applicantName || '—',
                companyName: item.companyName || '—',
                currentNodeName: item.currentNodeName || '',
                status: item.status || '',
                statusText: item.statusText || '',
                createdAt: item.createdAt,
                updatedAt: item.updatedAt,
                handledAt: item.handledAt,
                comment: item.comment || ''
            });
        });
    },

    onItemTap: function(e) {
        var bizId = e.currentTarget.dataset.id;
        var bizType = e.currentTarget.dataset.type;
        var targetUrl = this.getBizDetailUrl(bizType, bizId);
        if (!targetUrl) {
            wx.showToast({ title: '该单据类型暂未接入详情页', icon: 'none' });
            return;
        }
        wx.navigateTo({ url: targetUrl });
    },

    getBizDetailUrl: function(bizType, bizId) {
        switch (bizType) {
            case constants.BIZ_TYPE.PURCHASE:
                return '/pkg-purchase/pages/purchase/detail?id=' + bizId;
            case constants.BIZ_TYPE.SALES:
                return '/pkg-sales/pages/sales/detail?id=' + bizId;
            case constants.BIZ_TYPE.SALES_RETURN:
                return '/pkg-sales/pages/sales-return/detail?id=' + bizId;
            case 'PURCHASE_REQUISITION':
                return '/pkg-purchase/pages/procurement-request/detail?id=' + bizId;
            case 'STOCK_IN':
                return '/pkg-inventory/pages/inventory/stock-in/detail/detail?id=' + bizId;
            case 'STOCK_OUT':
                return '/pkg-inventory/pages/inventory/stock-out/detail/detail?id=' + bizId;
            case 'TRANSFER':
                return '/pkg-finance/pages/finance/transfer/detail/detail?id=' + bizId;
            case 'PAYMENT':
                return '/pkg-finance/pages/finance/payment/detail?id=' + bizId;
            case 'RECEIPT':
                return '/pkg-finance/pages/finance/receipt/detail?id=' + bizId;
            case 'EXPENSE':
                return '/pkg-system/pages/expense/detail/detail?id=' + bizId;
            default:
                return '';
        }
    },

    onApprove: function(e) {
        var nodeInstanceId = e.currentTarget.dataset.nodeInstanceId;
        var instanceId = e.currentTarget.dataset.instanceId;
        var self = this;
        wx.showModal({
            title: '确认通过',
            content: '确定通过该审批节点吗？',
            success: function(res) {
                if (res.confirm) {
                    self.submitApprovalAction(instanceId, nodeInstanceId, 'approve', '');
                }
            }
        });
    },

    onReject: function(e) {
        var nodeInstanceId = e.currentTarget.dataset.nodeInstanceId;
        var instanceId = e.currentTarget.dataset.instanceId;
        var self = this;
        wx.showModal({
            title: '确认拒绝',
            content: '请输入拒绝原因',
            editable: true,
            placeholderText: '请输入拒绝原因（选填）',
            success: function(res) {
                if (res.confirm) {
                    self.submitApprovalAction(instanceId, nodeInstanceId, 'reject', res.content || '');
                }
            }
        });
    },

    submitApprovalAction: function(instanceId, nodeInstanceId, action, comment) {
        var self = this;
        if (!nodeInstanceId) {
            wx.showToast({ title: '节点信息缺失', icon: 'none' });
            return;
        }
        this.setData({ actionId: instanceId });
        var request = action === 'approve'
            ? api.approveApprovalNode({ nodeInstanceId: nodeInstanceId, comment: comment || '' })
            : api.rejectApprovalNode({ nodeInstanceId: nodeInstanceId, comment: comment || '' });
        request.then(function() {
            wx.showToast({
                title: action === 'approve' ? '审批已通过' : '已拒绝',
                icon: 'success',
                duration: 1500
            });
            self.loadData();
        }).catch(function(err) {
            console.error('审批操作失败', err);
            wx.showToast({ title: '审批操作失败', icon: 'none' });
        }).finally(function() {
            self.setData({ actionId: null });
        });
    },

    formatAmount: function(n) {
        if (n === null || n === undefined || n === '') return '0.00';
        var num = Number(n);
        if (isNaN(num)) return '0.00';
        var parts = num.toFixed(2).split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return parts.join('.');
    },

    formatDateTime: function(time) {
        if (!time) return '—';
        var d = new Date(time);
        if (isNaN(d.getTime())) return '—';
        var y = d.getFullYear();
        var m = String(d.getMonth() + 1).padStart(2, '0');
        var day = String(d.getDate()).padStart(2, '0');
        var h = String(d.getHours()).padStart(2, '0');
        var min = String(d.getMinutes()).padStart(2, '0');
        return y + '-' + m + '-' + day + ' ' + h + ':' + min;
    },

    formatRelativeTime: function(time) {
        if (!time) return '';
        var d = new Date(time);
        if (isNaN(d.getTime())) return '';
        var now = new Date();
        var diff = now.getTime() - d.getTime();
        var minute = 60 * 1000;
        var hour = 60 * minute;
        var day = 24 * hour;
        if (diff < 0) return this.formatDateOnly(d);
        if (diff < minute) return '刚刚';
        if (diff < hour) return Math.floor(diff / minute) + '分钟前';
        if (diff < day) return Math.floor(diff / hour) + '小时前';
        if (diff < 2 * day) return '昨天';
        if (diff < 7 * day) return Math.floor(diff / day) + '天前';
        return this.formatDateOnly(d);
    },

    formatDateOnly: function(d) {
        var y = d.getFullYear();
        var m = String(d.getMonth() + 1).padStart(2, '0');
        var day = String(d.getDate()).padStart(2, '0');
        return y + '-' + m + '-' + day;
    },

    formatLedgerDate: function(d) {
        var y = d.getFullYear();
        var m = String(d.getMonth() + 1).padStart(2, '0');
        var day = String(d.getDate()).padStart(2, '0');
        return y + '.' + m + '.' + day;
    }
});
