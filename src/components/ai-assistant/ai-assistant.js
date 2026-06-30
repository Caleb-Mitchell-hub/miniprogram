/**
 * AI 助手组件
 * 躲猫猫式悬浮机器人 + 底部对话面板
 * 折叠时仅露出1/4圆边，可上下左右自由拖拽，松手吸附到最近边缘
 */

/**
 * HTML 实体转义
 */
function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * 行内格式：粗体 / 斜体 / 删除线 / 行内代码 / 链接
 */
function renderInline(text) {
  text = text.replace(/`([^`\n]+?)`/g, function (_, code) {
    return '<code class="ai-md-code">' + code + '</code>';
  });
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, label, url) {
    var safeUrl = /^(https?:\/\/|\/)/i.test(url) ? url : '#';
    return '<a class="ai-md-link" href="' + safeUrl + '">' + label + '</a>';
  });
  text = text.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/__([^_\n]+?)__/g, '<strong>$1</strong>');
  text = text.replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, '$1<em>$2</em>');
  text = text.replace(/(^|[^_])_([^_\n]+?)_(?!_)/g, '$1<em>$2</em>');
  text = text.replace(/~~([^~\n]+?)~~/g, '<del>$1</del>');
  return text;
}

/**
 * 轻量 Markdown → HTML 解析器
 */
function markdownToHtml(md) {
  if (!md) return '';
  var src = String(md).replace(/\r\n?/g, '\n').trim();
  var lines = src.split('\n');
  var out = [];
  var i = 0;
  var inUl = false, inOl = false, inCode = false, codeBuf = [];

  function closeLists() {
    if (inUl) { out.push('</ul>'); inUl = false; }
    if (inOl) { out.push('</ol>'); inOl = false; }
  }
  function closeCode() {
    if (inCode) {
      out.push('<pre class="ai-md-pre"><code class="ai-md-codeblock">' + escapeHtml(codeBuf.join('\n')) + '</code></pre>');
      inCode = false;
      codeBuf = [];
    }
  }

  while (i < lines.length) {
    var line = lines[i];
    if (/^```/.test(line)) {
      if (inCode) { closeCode(); i++; continue; }
      closeLists();
      inCode = true;
      codeBuf = [];
      i++;
      continue;
    }
    if (inCode) { codeBuf.push(line); i++; continue; }
    if (/^\s*$/.test(line)) { closeLists(); i++; continue; }
    if (/^\s*-{3,}\s*$/.test(line)) { closeLists(); out.push('<hr class="ai-md-hr"/>'); i++; continue; }
    var hMatch = /^(#{1,3})\s+(.+)$/.exec(line);
    if (hMatch) {
      closeLists();
      var level = hMatch[1].length;
      out.push('<h' + level + ' class="ai-md-h' + level + '">' + renderInline(escapeHtml(hMatch[2])) + '</h' + level + '>');
      i++;
      continue;
    }
    if (/^>\s?/.test(line)) {
      closeLists();
      var quote = line.replace(/^>\s?/, '');
      out.push('<blockquote class="ai-md-quote">' + renderInline(escapeHtml(quote)) + '</blockquote>');
      i++;
      continue;
    }
    var ulMatch = /^\s*[-*]\s+(.+)$/.exec(line);
    if (ulMatch) {
      if (inOl) { out.push('</ol>'); inOl = false; }
      if (!inUl) { out.push('<ul class="ai-md-ul">'); inUl = true; }
      out.push('<li>' + renderInline(escapeHtml(ulMatch[1])) + '</li>');
      i++;
      continue;
    }
    var olMatch = /^\s*\d+\.\s+(.+)$/.exec(line);
    if (olMatch) {
      if (inUl) { out.push('</ul>'); inUl = false; }
      if (!inOl) { out.push('<ol class="ai-md-ol">'); inOl = true; }
      out.push('<li>' + renderInline(escapeHtml(olMatch[1])) + '</li>');
      i++;
      continue;
    }
    closeLists();
    var paraLines = [line];
    i++;
    while (i < lines.length) {
      var nxt = lines[i];
      if (/^\s*$/.test(nxt)) break;
      if (/^#{1,3}\s/.test(nxt)) break;
      if (/^>\s?/.test(nxt)) break;
      if (/^\s*[-*]\s+/.test(nxt)) break;
      if (/^\s*\d+\.\s+/.test(nxt)) break;
      if (/^\s*-{3,}\s*$/.test(nxt)) break;
      if (/^```/.test(nxt)) break;
      paraLines.push(nxt);
      i++;
    }
    var para = paraLines.join('\n');
    para = para.split('\n').map(function (p) { return renderInline(escapeHtml(p)); }).join('<br/>');
    out.push('<p class="ai-md-p">' + para + '</p>');
  }
  closeLists();
  closeCode();
  return out.join('');
}

const AI_CONFIG = {
  DIFY_API_KEY: 'app-44BSkcX2GFtLeuYL7CIff2vN',
  DIFY_BASE_URL: 'http://localhost:8089/v1',
  DIFY_USER_PREFIX: 'wms_user_',
  TIMEOUT: 120000,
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
    // 会话ID（Workflow 工作流无会话能力，保留字段兼容旧代码但不使用）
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
      this._btnSize = 88 * rpx;
      this._visible = 22 * rpx;
      this._hidden = 66 * rpx;
      this._margin = 12 * rpx;
      this._rpx = rpx;

      // 初始位置：右侧折叠，屏幕中间偏上
      const initY = sysInfo.windowHeight * 0.45;
      const initX = this._getCollapsedX('right');

      this.setData({
        posX: initX,
        posY: initY,
      });

      this.loadHistory();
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

    // ==================== Dify Workflow API 调用 ====================

    _callDifyAPI(query) {
      const that = this;
      const app = getApp();
      const userId = AI_CONFIG.DIFY_USER_PREFIX + (app.globalData?.tenantId || 'anonymous');

      // Workflow 应用：query 作为 inputs 变量
      // 不传 response_mode（Dify 默认走 streaming），但不用 enableChunked：
      // 小程序真机调试时 enableChunked 偶发丢数据；让 wx.request 一次收完整个响应体
      const data = {
        inputs: { query: query },
        user: userId,
        response_mode: 'streaming',
      };

      // 创建一个占位 AI 消息（流式到达时增量更新该消息内容）
      const aiMsgId = ++that.data._msgId;
      const aiMsg = {
        id: aiMsgId,
        role: 'ai',
        content: '',
        time: that._formatTime(),
        _streaming: true,
      };
      const messagesWithPlaceholder = [...that.data.messages, aiMsg];
      that.setData({
        messages: messagesWithPlaceholder,
        scrollToId: 'msg-' + aiMsgId,
      });

      const that2 = that; // 给回调里用

      // 标记：是否已成功处理（避免 fail 在 success 之后误删消息）
      let settled = false;

      // 工具：把任意形态的 data 转字符串
      function chunkToString(chunk) {
        if (!chunk) return '';
        if (typeof chunk === 'string') return chunk;
        if (chunk instanceof ArrayBuffer) {
          const u8 = new Uint8Array(chunk);
          let s = '';
          for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]);
          return s;
        }
        return String(chunk);
      }

      // 工具：用最终内容替换占位消息
      function finalizeWith(content) {
        if (settled) return;
        settled = true;
        const finalContent = content || '（AI 未返回内容）';
        const newMessages = that2.data.messages.map(function (m) {
          if (m.id === aiMsgId) {
            // AI 消息：保存原始 Markdown + 解析后的 HTML
            return {
              id: m.id,
              role: 'ai',
              content: finalContent,
              html: markdownToHtml(finalContent),
              time: m.time,
            };
          }
          return m;
        });
        that2.setData({
          messages: newMessages,
          loading: false,
          scrollToId: 'msg-' + aiMsgId,
        });
        that2._saveHistory();
      }

      // 工具：请求失败时移除占位消息
      function failWith(err) {
        if (settled) return;
        settled = true;
        console.error('[AI助手] Dify API 请求失败:', err);
        const newMessages = that2.data.messages.filter(function (m) { return m.id !== aiMsgId; });
        that2.setData({ messages: newMessages, loading: false });
        if (err && err.errMsg && err.errMsg.indexOf('timeout') > -1) {
          that2._handleError('AI 响应超时，请简化问题后重试');
        } else {
          that2._handleError('网络连接失败，请检查网络后重试');
        }
      }

      wx.request({
        url: AI_CONFIG.DIFY_BASE_URL + '/workflows/run',
        method: 'POST',
        header: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + AI_CONFIG.DIFY_API_KEY,
          'Accept': 'text/event-stream',
        },
        data: data,
        timeout: AI_CONFIG.TIMEOUT,
        // 关键：让响应保持原始字符串
        responseType: 'text',
        // 不使用 enableChunked（真机调试偶发丢数据），让 wx.request 一次接收完整响应
        success(res) {
          console.log('[AI助手] success 触发, statusCode:', res.statusCode, 'res.data 类型:', typeof res.data, '长度:', (res.data && res.data.length) || 0);
          const final = chunkToString(res.data);
          console.log('[AI助手] 完整 SSE 长度:', final.length, '前300字符:', final.slice(0, 300));
          try {
            const answer = that2._parseWorkflowSSE(final);
            console.log('[AI助手] 解析出 answer:', JSON.stringify(answer).slice(0, 200));
            finalizeWith(answer);
          } catch (e) {
            console.error('[AI助手] SSE 解析失败:', e, '原始长度:', final.length);
            finalizeWith('');
          }
        },
        fail: failWith,
        // 微信真机调试偶发 success 之后又触发 fail / complete，先屏蔽
        complete() { /* noop */ },
      });
    },

    /**
     * 解析 Dify Workflow SSE 响应，取 workflow_finished 事件中的最终答案
     * 响应格式：每行以 "data: " 开头，JSON 事件
     *   workflow_started / node_started / node_finished / workflow_finished / ...
     * 最终答案在 workflow_finished.data.outputs 里（具体字段取决于工作流结束节点）
     */
    _parseWorkflowSSE(raw) {
      if (!raw) return '';

      // wx.request 在不同 responseType 下 res.data 类型不同，统一转字符串
      let text;
      if (typeof raw === 'string') {
        text = raw;
      } else if (raw instanceof ArrayBuffer) {
        // 配合 responseType: 'arraybuffer' 时
        text = String.fromCharCode.apply(null, new Uint8Array(raw));
      } else if (raw && raw.data !== undefined) {
        // wx.request 返回的对象结构
        text = typeof raw.data === 'string' ? raw.data : String(raw.data);
      } else {
        text = String(raw);
      }
      if (!text) return '';

      const lines = text.split(/\r?\n/);
      let finalOutputs = null;
      let workflowError = null;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || line.indexOf('data:') !== 0) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        try {
          const evt = JSON.parse(payload);
          if (evt.event === 'workflow_finished' && evt.data && evt.data.outputs) {
            finalOutputs = evt.data.outputs;
          } else if (evt.event === 'workflow_failed') {
            workflowError = (evt.data && (evt.data.error || evt.data.message)) || '工作流执行失败';
          }
        } catch (e) {
          // 非 JSON 行（心跳等），忽略
        }
      }

      if (workflowError) {
        throw new Error(workflowError);
      }
      if (!finalOutputs) return '';

      console.log('[AI助手] outputs keys:', Object.keys(finalOutputs));
      console.log('[AI助手] outputs:', JSON.stringify(finalOutputs).slice(0, 500));

      // 取到原始文本（answer 可能为 null，用 || 链安全跳过）
      var result = (typeof finalOutputs === 'string' ? finalOutputs : '')
        || finalOutputs.answer
        || finalOutputs.tip
        || finalOutputs.text
        || finalOutputs.result
        || finalOutputs.output
        || finalOutputs.response;

      if (!result) return '';

      // 移除 <think>...</think> 推理标签（Dify UI 不显示这部分，保持一致）
      var cleaned = result.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
      return cleaned || result.trim();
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
              inputValue: '',
              _msgId: 0,
            });
            wx.removeStorageSync(AI_CONFIG.STORAGE_KEY_MESSAGES);
          }
        },
      });
    },

    // ==================== 复制 AI 回复 ====================

    /**
     * 复制 AI 消息的原始 Markdown 文本到剪贴板
     * 解决 <rich-text> 不支持长按选中的问题
     */
    onCopyMessage(e) {
      const content = (e.currentTarget.dataset.content || '').toString();
      if (!content) {
        wx.showToast({ title: '内容为空', icon: 'none' });
        return;
      }
      wx.setClipboardData({
        data: content,
        success() {
          wx.showToast({ title: '已复制', icon: 'success', duration: 1500 });
        },
        fail(err) {
          console.error('[AI助手] 复制失败:', err);
          wx.showToast({ title: '复制失败', icon: 'none' });
        },
      });
    },

    // ==================== 本地存储 ====================

    loadHistory() {
      try {
        const saved = wx.getStorageSync(AI_CONFIG.STORAGE_KEY_MESSAGES);
        if (saved && Array.isArray(saved)) {
          // 补全 AI 消息的 html 字段（兼容旧版本存储）
          const messages = saved.slice(-AI_CONFIG.MAX_HISTORY_MESSAGES).map(function (m) {
            if (m.role === 'ai' && m.content && !m.html) {
              m.html = markdownToHtml(m.content);
            }
            return m;
          });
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
