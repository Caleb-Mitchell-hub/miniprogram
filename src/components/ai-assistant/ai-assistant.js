/**
 * AI 助手组件
 * 悬浮机器人 + 底部对话面板
 */

const AI_CONFIG = {
  DIFY_API_KEY: 'app-xxxxxxxxxxxxx',
  DIFY_BASE_URL: 'https://api.dify.ai/v1',
  DIFY_USER_PREFIX: 'wms_user_',
  TIMEOUT: 30000,
  STORAGE_KEY_CONVERSATION_ID: 'ai_assistant_conversation_id',
  STORAGE_KEY_MESSAGES: 'ai_assistant_messages',
  MAX_HISTORY_MESSAGES: 50,
};

Component({
  data: {
    // 消息列表
    messages: [],
    // 输入框内容
    inputValue: '',
    // 等待AI回复
    loading: false,
    // 会话ID
    conversationId: '',
    // 对话框显隐
    dialogVisible: false,
    // 悬浮按钮Y坐标 (px)
    btnY: 400,
    // 是否正在拖拽
    btnDragging: false,
    // 滚动目标
    scrollToId: '',
    // 消息ID计数器
    _msgId: 0,
    // 屏幕高度
    _screenHeight: 0,
    // 触摸起始Y
    _touchStartY: 0,
    // 按钮初始Y（拖拽开始时的位置）
    _btnStartY: 0,
    // 是否发生了拖拽移动
    _hasMoved: false,
  },

  lifetimes: {
    attached() {
      // 获取屏幕高度
      const sysInfo = wx.getSystemInfoSync();
      this.setData({
        _screenHeight: sysInfo.windowHeight,
        btnY: sysInfo.windowHeight * 0.45, // 初始位置在屏幕中间偏上
      });

      // 加载历史消息
      this.loadHistory();
      // 加载会话ID
      const conversationId = wx.getStorageSync(AI_CONFIG.STORAGE_KEY_CONVERSATION_ID) || '';
      this.setData({ conversationId });
    },
  },

  methods: {
    // ==================== 悬浮按钮拖拽 ====================

    onTouchStart(e) {
      this.setData({ btnDragging: true });
      this.data._touchStartY = e.touches[0].clientY;
      this.data._btnStartY = this.data.btnY;
      this.data._hasMoved = false;
    },

    onTouchMove(e) {
      const moveY = e.touches[0].clientY - this.data._touchStartY;
      if (Math.abs(moveY) > 5) {
        this.data._hasMoved = true;
      }
      let newY = this.data._btnStartY + moveY;
      // 限制范围：屏幕 10% ~ 85%
      const minY = this.data._screenHeight * 0.1;
      const maxY = this.data._screenHeight * 0.85;
      newY = Math.max(minY, Math.min(maxY, newY));
      this.setData({ btnY: newY });
    },

    onTouchEnd() {
      this.setData({ btnDragging: false });
      // 松手后吸附到三等分点
      const h = this.data._screenHeight;
      const y = this.data.btnY;
      const third = h / 3;
      let snapY;
      if (y < third) {
        snapY = h * 0.12;  // 吸附到上1/3
      } else if (y < third * 2) {
        snapY = h * 0.45;  // 吸附到中间
      } else {
        snapY = h * 0.78;  // 吸附到下1/3
      }
      this.setData({ btnY: snapY });
    },

    // ==================== 机器人点击 ====================

    onRobotTap() {
      // 如果发生了拖拽移动，不触发点击
      if (this.data._hasMoved) return;
      this.setData({ dialogVisible: true });
    },

    // ==================== 对话框 ====================

    onCloseDialog() {
      this.setData({ dialogVisible: false });
    },

    // ==================== 输入 ====================

    onInputChange(e) {
      this.setData({ inputValue: e.detail.value });
    },

    // ==================== 发送消息 ====================

    onSendMessage() {
      const query = this.data.inputValue.trim();
      if (!query || this.data.loading) return;

      // 添加用户消息
      const userMsg = {
        id: ++this.data._msgId,
        role: 'user',
        content: query,
        time: this._formatTime(),
      };
      const messages = [...this.data.messages, userMsg];

      this.setData({
        messages,
        inputValue: '',
        loading: true,
        scrollToId: 'msg-' + userMsg.id,
      });

      // 调用 Dify API
      this._callDifyAPI(query);
    },

    // ==================== Dify API 调用 ====================

    _callDifyAPI(query) {
      const that = this;
      const app = getApp();
      const userId = AI_CONFIG.DIFY_USER_PREFIX + (app.globalData?.tenantId || 'anonymous');

      const data = {
        query: query,
        user: userId,
        response_mode: 'blocking',
      };
      if (that.data.conversationId) {
        data.conversation_id = that.data.conversationId;
      }

      wx.request({
        url: AI_CONFIG.DIFY_BASE_URL + '/chat-messages',
        method: 'POST',
        header: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + AI_CONFIG.DIFY_API_KEY,
        },
        data: data,
        timeout: AI_CONFIG.TIMEOUT,
        success(res) {
          if (res.statusCode === 200 && res.data) {
            const body = res.data;
            const answer = body.answer || '（AI 未返回内容）';
            const conversationId = body.conversation_id || '';

            // 保存会话ID
            if (conversationId && conversationId !== that.data.conversationId) {
              that.setData({ conversationId });
              wx.setStorageSync(AI_CONFIG.STORAGE_KEY_CONVERSATION_ID, conversationId);
            }

            // 添加AI回复
            const aiMsg = {
              id: ++that.data._msgId,
              role: 'ai',
              content: answer,
              time: that._formatTime(),
            };
            const newMessages = [...that.data.messages, aiMsg];
            that.setData({
              messages: newMessages,
              loading: false,
              scrollToId: 'msg-' + aiMsg.id,
            });

            that._saveHistory();
          } else {
            that._handleError((res.data && res.data.message) || 'AI 服务返回异常');
          }
        },
        fail(err) {
          console.error('[AI助手] Dify API 请求失败:', err);
          if (err.errMsg && err.errMsg.indexOf('timeout') > -1) {
            that._handleError('AI 响应超时，请简化问题后重试');
          } else {
            that._handleError('网络连接失败，请检查网络后重试');
          }
        },
      });
    },

    _handleError(msg) {
      const aiMsg = {
        id: ++this.data._msgId,
        role: 'ai',
        content: '⚠️ ' + msg,
        time: this._formatTime(),
      };
      const newMessages = [...this.data.messages, aiMsg];
      this.setData({
        messages: newMessages,
        loading: false,
        scrollToId: 'msg-' + aiMsg.id,
      });
      this._saveHistory();
      wx.showToast({ title: msg, icon: 'none', duration: 2000 });
    },

    // ==================== 清空历史 ====================

    onClearHistory() {
      const that = this;
      wx.showModal({
        title: '清空对话',
        content: '确认清空所有对话记录？',
        success(res) {
          if (res.confirm) {
            that.setData({
              messages: [],
              conversationId: '',
              inputValue: '',
              _msgId: 0,
            });
            wx.removeStorageSync(AI_CONFIG.STORAGE_KEY_MESSAGES);
            wx.removeStorageSync(AI_CONFIG.STORAGE_KEY_CONVERSATION_ID);
          }
        },
      });
    },

    // ==================== 本地存储 ====================

    loadHistory() {
      try {
        const saved = wx.getStorageSync(AI_CONFIG.STORAGE_KEY_MESSAGES);
        if (saved && Array.isArray(saved)) {
          const messages = saved.slice(-AI_CONFIG.MAX_HISTORY_MESSAGES);
          let maxId = 0;
          messages.forEach(function (m) { if (m.id > maxId) maxId = m.id; });
          this.setData({ messages: messages, _msgId: maxId });
        }
      } catch (e) {
        console.error('[AI助手] 加载历史失败:', e);
      }
    },

    _saveHistory() {
      try {
        const messages = this.data.messages.slice(-AI_CONFIG.MAX_HISTORY_MESSAGES);
        wx.setStorageSync(AI_CONFIG.STORAGE_KEY_MESSAGES, messages);
      } catch (e) {
        console.error('[AI助手] 保存历史失败:', e);
      }
    },

    // ==================== 工具方法 ====================

    _formatTime() {
      const now = new Date();
      const h = now.getHours().toString().padStart(2, '0');
      const m = now.getMinutes().toString().padStart(2, '0');
      return h + ':' + m;
    },
  },
});
