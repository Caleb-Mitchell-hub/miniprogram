/**
 * AI 助手组件
 * 躲猫猫式悬浮机器人 + 底部对话面板
 * 折叠时仅露出1/4圆边，可上下左右自由拖拽，松手吸附到最近边缘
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
    // 按钮X坐标 (px)
    posX: 0,
    // 按钮Y坐标 (px)
    posY: 300,
    // 贴边侧: 'left' | 'right'
    side: 'right',
    // 是否折叠（只露出1/4）
    collapsed: true,
    // 是否正在拖拽
    btnDragging: false,
    // 滚动目标
    scrollToId: '',
    // 消息ID计数器
    _msgId: 0,
  },

  lifetimes: {
    attached() {
      const sysInfo = wx.getSystemInfoSync();
      const rpx = sysInfo.windowWidth / 750;

      // 缓存屏幕参数
      this._screenWidth = sysInfo.windowWidth;
      this._screenHeight = sysInfo.windowHeight;
      this._btnSize = 88 * rpx;        // 按钮宽度 88rpx → px
      this._visible = 22 * rpx;        // 折叠时露出 22rpx
      this._hidden = 66 * rpx;         // 折叠时隐藏 66rpx
      this._margin = 12 * rpx;         // 展开时距边缘 12rpx
      this._rpx = rpx;

      // 初始位置：右侧折叠，屏幕中间偏上
      const initY = sysInfo.windowHeight * 0.45;
      const initX = this._getCollapsedX('right');

      this.setData({
        posX: initX,
        posY: initY,
      });

      // 加载历史消息
      this.loadHistory();
      // 加载会话ID
      const conversationId = wx.getStorageSync(AI_CONFIG.STORAGE_KEY_CONVERSATION_ID) || '';
      this.setData({ conversationId });
    },
  },

  methods: {
    // ==================== 位置计算 ====================

    /**
     * 计算折叠状态下的X坐标
     * 左侧折叠：按钮右侧仅露出 22rpx，其余 66rpx 在屏幕外
     * 右侧折叠：按钮左侧仅露出 22rpx，其余 66rpx 在屏幕外
     */
    _getCollapsedX(side) {
      if (side === 'left') {
        return -(this._hidden);
      } else {
        return this._screenWidth - this._visible;
      }
    },

    /**
     * 计算展开状态下的X坐标（按钮完全在屏幕内）
     */
    _getExpandedX(side) {
      if (side === 'left') {
        return this._margin;
      } else {
        return this._screenWidth - this._btnSize - this._margin;
      }
    },

    /**
     * 展开按钮（滑入屏幕内）
     */
    _expandButton() {
      const x = this._getExpandedX(this.data.side);
      // 用setData设置，并同步data（setData是异步的，但我们强制同步data）
      this.data.posX = x;
      this.data.collapsed = false;
      this.setData({ posX: x, collapsed: false });
    },

    /**
     * 折叠按钮（3/4 隐藏到屏幕外）
     */
    _collapseButton() {
      const x = this._getCollapsedX(this.data.side);
      this.data.posX = x;
      this.data.collapsed = true;
      this.setData({ posX: x, collapsed: true });
    },

    // ==================== 拖拽逻辑 ====================

    onTouchStart(e) {
      this._touchStartX = e.touches[0].clientX;
      this._touchStartY = e.touches[0].clientY;
      this._hasMoved = false;

      // 记录拖拽起始位置：用当前实际位置（折叠时用折叠位置，展开时用展开位置）
      this._dragStartX = this.data.posX;
      this._dragStartY = this.data.posY;
    },

    onTouchMove(e) {
      const dx = e.touches[0].clientX - this._touchStartX;
      const dy = e.touches[0].clientY - this._touchStartY;

      // 移动超过 5px 视为拖拽
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        if (!this._hasMoved) {
          this._hasMoved = true;
          this.setData({ btnDragging: true });
          // 首次移动：如果是折叠状态，先展开并以展开位置为拖拽起点
          if (this.data.collapsed) {
            const expandedX = this._getExpandedX(this.data.side);
            this.data.posX = expandedX;
            this.data.collapsed = false;
            this.setData({ posX: expandedX, collapsed: false });
            this._dragStartX = expandedX;
          }
        }
      }

      if (!this._hasMoved) return;

      let newX = this._dragStartX + dx;
      let newY = this._dragStartY + dy;

      // 边界限制：至少保留 20rpx 在屏幕内（防止完全移出屏幕）
      const minVisible = 20 * this._rpx;
      const minX = -(this._btnSize - minVisible);
      const maxX = this._screenWidth - minVisible;
      const minY = 0;
      const maxY = this._screenHeight - this._btnSize;

      newX = Math.max(minX, Math.min(maxX, newX));
      newY = Math.max(minY, Math.min(maxY, newY));

      this.setData({ posX: newX, posY: newY });
    },

    onTouchEnd() {
      this.setData({ btnDragging: false });

      if (this._hasMoved) {
        // 判断吸附到哪一侧：按钮中心点在哪半边就贴哪边
        const centerX = this.data.posX + this._btnSize / 2;
        const newSide = centerX < this._screenWidth / 2 ? 'left' : 'right';

        if (newSide !== this.data.side) {
          this.setData({ side: newSide });
        }

        // 拖拽结束 → 折叠回边缘
        this._collapseButton();
      } else {
        // 无移动 = 纯点击 → 展开按钮 + 打开对话框
        this._expandButton();
        // 等待展开动画完成后弹出对话框
        setTimeout(() => {
          this.setData({ dialogVisible: true });
        }, 180);
      }
    },

    // ==================== 点击机器人 ====================

    // onRobotTap 已废弃，点击逻辑合并到 onTouchEnd 中处理

    // ==================== 对话框 ====================

    onCloseDialog() {
      this.setData({ dialogVisible: false });
      // 对话框收起后折叠按钮
      setTimeout(() => {
        this._collapseButton();
      }, 350);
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

            if (conversationId && conversationId !== that.data.conversationId) {
              that.setData({ conversationId });
              wx.setStorageSync(AI_CONFIG.STORAGE_KEY_CONVERSATION_ID, conversationId);
            }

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
