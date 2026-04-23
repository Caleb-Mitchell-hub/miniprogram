Component({
  properties: {
    // 是否显示切换按钮
    showToggle: {
      type: Boolean,
      default: true
    },
    // 当前状态 - 用于判断按钮显示和发送提醒按钮
    status: {
      type: String,
      default: ''
    },
    // 流程实例ID
    processInstanceId: {
      type: String,
      default: ''
    },
    // 当前任务
    currentTask: {
      type: Object,
      default: null
    },
    // 流程是否完成
    finished: {
      type: Boolean,
      default: false
    },
    // 结果文本（通过/拒绝）
    resultText: {
      type: String,
      default: ''
    },
    // 流程图URL
    diagramUrl: {
      type: String,
      default: ''
    },
    // 审批流程节点（按时间顺序）
    processNodes: {
      type: Array,
      default: []
    },
    // 历史节点（兼容旧数据）
    historyNodes: {
      type: Array,
      default: []
    },
    // 业务类型
    bizType: {
      type: String,
      default: ''
    },
    // 业务ID
    bizId: {
      type: Number,
      default: null
    }
  },

  data: {
    showPanel: false
  },

  methods: {
    onTogglePanel: function() {
      this.setData({ showPanel: !this.data.showPanel });
    },

    onClosePanel: function() {
      this.setData({ showPanel: false });
    },

    onSendReminder: function() {
      var currentTask = this.data.currentTask;
      if (!currentTask || !currentTask.taskId) {
        wx.showToast({ title: '无待审批任务', icon: 'none' });
        return;
      }

      wx.showModal({
        title: '发送提醒',
        content: '确定要发送消息提醒审批人吗？',
        success: function(res) {
          if (res.confirm) {
            // 调用发送提醒API
            var api = require('../../services/api.js');
            api.sendApprovalReminder(currentTask.taskId).then(function() {
              wx.showToast({ title: '提醒已发送', icon: 'success' });
            }).catch(function(err) {
              wx.showToast({ title: '发送失败', icon: 'none' });
            });
          }
        }
      });
    }
  }
});