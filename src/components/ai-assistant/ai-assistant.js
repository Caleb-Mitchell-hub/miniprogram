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

function parseAssistantContent(content) {
  var source = String(content || '');
  var reasoning = [];
  var answer = '';
  var cursor = 0;
  var pattern = /<think>([\s\S]*?)(<\/think>|$)/ig;
  var match;

  while ((match = pattern.exec(source)) !== null) {
    answer += source.slice(cursor, match.index);
    if (match[1]) reasoning.push(match[1].trim());
    cursor = match.index + match[0].length;
    if (!match[2]) {
      cursor = source.length;
      break;
    }
  }
  answer += source.slice(cursor);

  return {
    answer: answer.replace(/<\/?think>/ig, '').trim(),
    reasoning: reasoning.filter(Boolean).join('\n\n'),
  };
}

function buildAssistantMessageView(rawContent, previousMessage) {
  var parsed = parseAssistantContent(rawContent);
  return {
    content: parsed.answer,
    html: markdownToHtml(parsed.answer),
    reasoning: parsed.reasoning,
    reasoningHtml: markdownToHtml(parsed.reasoning),
    reasoningExpanded: previousMessage ? previousMessage.reasoningExpanded === true : false,
  };
}

const aiService = require('../../services/ai');
const apiService = require('../../services/api');
const { AI_CONFIG } = require('../../config/ai');

const SESSION_LIMIT = 20;

function getSessionStorageKey() {
  return AI_CONFIG.STORAGE_KEY_SESSIONS || 'ai_assistant_sessions';
}

function getCurrentSessionStorageKey() {
  return AI_CONFIG.STORAGE_KEY_CURRENT_SESSION || 'ai_assistant_current_session_id';
}

function createSessionId() {
  return 'session-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
}

function formatClockTime(date) {
  var source = date || new Date();
  var h = source.getHours().toString().padStart(2, '0');
  var m = source.getMinutes().toString().padStart(2, '0');
  return h + ':' + m;
}

function normalizeStoredMessages(messages) {
  return (Array.isArray(messages) ? messages : [])
    .slice(-AI_CONFIG.MAX_HISTORY_MESSAGES)
    .map(function (message) {
      var copy = Object.assign({}, message);
      if (copy.role === 'ai' && copy.content) {
        var view = buildAssistantMessageView(copy.content, copy);
        copy.content = view.content || copy.content;
        copy.html = view.html || copy.html || markdownToHtml(copy.content);
        copy.reasoning = copy.reasoning || view.reasoning;
        copy.reasoningHtml = copy.reasoningHtml || view.reasoningHtml;
        copy.reasoningExpanded = copy.reasoningExpanded === true;
      }
      return copy;
    });
}

function getMaxMessageId(messages) {
  var maxId = 0;
  normalizeStoredMessages(messages).forEach(function (message) {
    if (message.id > maxId) maxId = message.id;
  });
  return maxId;
}

function buildSessionTitle(messages) {
  var list = Array.isArray(messages) ? messages : [];
  var firstUser = list.find(function (message) {
    return message.role === 'user' && message.content;
  });
  var rawTitle = firstUser && firstUser.content ? String(firstUser.content).trim() : '';
  if (!rawTitle) return '新会话';
  return rawTitle.length > 14 ? rawTitle.slice(0, 14) + '...' : rawTitle;
}

function buildSessionRecord(session, messages) {
  var normalizedMessages = normalizeStoredMessages(messages);
  var lastMessage = normalizedMessages[normalizedMessages.length - 1];
  var updatedTime = lastMessage && lastMessage.time ? lastMessage.time : formatClockTime();
  return {
    id: (session && session.id) || createSessionId(),
    title: buildSessionTitle(normalizedMessages),
    updatedAt: Date.now(),
    updatedTime: updatedTime,
    messageCount: normalizedMessages.length,
    messages: normalizedMessages,
  };
}

function normalizeSession(session, index) {
  var messages = normalizeStoredMessages(session && session.messages);
  return {
    id: (session && session.id) || createSessionId(),
    title: (session && session.title) || buildSessionTitle(messages),
    updatedAt: Number(session && session.updatedAt) || Date.now() - index,
    updatedTime: (session && session.updatedTime) || (messages.length ? messages[messages.length - 1].time : formatClockTime()),
    messageCount: messages.length,
    messages: messages,
  };
}

function createEmptySession() {
  return buildSessionRecord({ id: createSessionId() }, []);
}

function upsertCurrentSession(sessions, currentSessionId, messages) {
  var currentId = currentSessionId || createSessionId();
  var found = false;
  var source = Array.isArray(sessions) ? sessions : [];
  var nextSessions = source.map(function (session, index) {
    var normalized = normalizeSession(session, index);
    if (normalized.id !== currentId) return normalized;
    found = true;
    return buildSessionRecord(normalized, messages);
  });

  if (!found) {
    nextSessions.unshift(buildSessionRecord({ id: currentId }, messages));
  }

  return {
    currentSessionId: currentId,
    sessions: nextSessions.slice(0, SESSION_LIMIT),
  };
}

function getAppInstance() {
  try {
    return typeof getApp === 'function' ? getApp({ allowDefault: true }) : null;
  } catch (error) {
    return null;
  }
}

function debugLog() {
  const app = getAppInstance();
  const logger = app && app.globalData && app.globalData.log;
  if (typeof logger === 'function') {
    logger.apply(app.globalData, arguments);
    return;
  }
  if (app && app.globalData && app.globalData.DEBUG) {
    console.log.apply(console, arguments);
  }
}

function debugWarn() {
  const app = getAppInstance();
  if (app && app.globalData && app.globalData.DEBUG) {
    console.warn.apply(console, arguments);
  }
}

Component({
  data: {
    // 消息列表
    messages: [],
    sessions: [],
    currentSessionId: '',
    sessionPanelVisible: false,
    // 输入框内容
    inputValue: '',
    // 等待AI回复
    loading: false,
    hasStreamingContent: false,
    uploadedFile: null,
    uploadingFile: false,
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
      this.setData({ dialogVisible: false, sessionPanelVisible: false });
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

    onChooseFile() {
      const that = this;
      if (this.data.loading || this.data.uploadingFile) return;

      if (typeof wx.chooseMessageFile !== 'function') {
        wx.showToast({ title: '当前微信版本不支持选择文件', icon: 'none' });
        return;
      }

      wx.chooseMessageFile({
        count: 1,
        type: 'file',
        success(res) {
          const file = res.tempFiles && res.tempFiles[0];
          if (!file) return;
          that._uploadSelectedFile(file);
        },
        fail(err) {
          const errMsg = (err && err.errMsg) || '';
          if (errMsg.indexOf('cancel') === -1) {
            debugWarn('[AI助手][upload] choose file failed', err);
            wx.showToast({ title: '选择文件失败', icon: 'none' });
          }
        },
      });
    },

    onRemoveUploadedFile() {
      if (this.data.uploadingFile) return;
      this.setData({ uploadedFile: null });
    },

    onToggleReasoning(e) {
      const id = Number(e.currentTarget.dataset.id);
      const messages = this.data.messages.map(function (message) {
        if (message.id !== id) return message;
        return {
          ...message,
          reasoningExpanded: message.reasoningExpanded !== true,
        };
      });
      this.setData({ messages: messages });
      this._saveHistory();
    },

    onToggleSessionPanel() {
      this.setData({ sessionPanelVisible: !this.data.sessionPanelVisible });
    },

    onCreateSession() {
      if (this.data.loading) {
        wx.showToast({ title: 'AI回复中，请稍后新建会话', icon: 'none' });
        return;
      }

      const snapshot = upsertCurrentSession(this.data.sessions, this.data.currentSessionId, this.data.messages);
      const newSession = createEmptySession();
      const sessions = [newSession].concat(snapshot.sessions.filter(function (session) {
        return session.id !== newSession.id;
      })).slice(0, SESSION_LIMIT);

      this.setData({
        sessions: sessions,
        currentSessionId: newSession.id,
        messages: [],
        inputValue: '',
        sessionPanelVisible: false,
        hasStreamingContent: false,
        uploadedFile: null,
        uploadingFile: false,
        _msgId: 0,
        scrollToId: '',
      });
      this._saveHistory();
    },

    onSelectSession(e) {
      if (this.data.loading) {
        wx.showToast({ title: 'AI回复中，请稍后切换会话', icon: 'none' });
        return;
      }

      const id = e && e.currentTarget && e.currentTarget.dataset ? e.currentTarget.dataset.id : '';
      if (!id) return;

      const snapshot = upsertCurrentSession(this.data.sessions, this.data.currentSessionId, this.data.messages);
      const target = snapshot.sessions.find(function (session) {
        return session.id === id;
      });
      if (!target) return;

      const messages = normalizeStoredMessages(target.messages);
      this.setData({
        sessions: snapshot.sessions,
        currentSessionId: id,
        messages: messages,
        inputValue: '',
        sessionPanelVisible: false,
        hasStreamingContent: false,
        uploadedFile: null,
        uploadingFile: false,
        _msgId: getMaxMessageId(messages),
        scrollToId: messages.length ? 'msg-' + messages[messages.length - 1].id : '',
      });
      this._saveHistory();
    },

    _uploadSelectedFile(file) {
      const that = this;
      const filePath = file.path || file.tempFilePath;
      const fileName = file.name || this._getFileName(filePath);
      if (!filePath) {
        wx.showToast({ title: '文件路径无效', icon: 'none' });
        return;
      }

      debugLog('[AI助手][upload] start', {
        fileName: fileName,
        size: file.size,
        path: filePath,
      });
      this.setData({ uploadingFile: true });
      wx.showLoading({ title: '上传中', mask: true });

      return apiService.uploadAiAssistantFile(filePath, fileName).then(function (result) {
        const uploadedFile = {
          id: result.id,
          fileName: result.fileName || fileName,
          fileUrl: result.fileUrl,
          fileSize: result.fileSize || file.size || 0,
          fileSizeText: that._formatFileSize(result.fileSize || file.size || 0),
          fileType: result.fileType || '',
          mimeType: result.mimeType || '',
        };
        debugLog('[AI助手][upload] success', uploadedFile);
        that.setData({
          uploadedFile: uploadedFile,
          uploadingFile: false,
        });
        wx.hideLoading();
        wx.showToast({ title: '上传成功', icon: 'success' });
      }).catch(function (err) {
        debugWarn('[AI助手][upload] failed', err);
        that.setData({ uploadingFile: false });
        wx.hideLoading();
        wx.showToast({
          title: (err && err.message) || '上传失败',
          icon: 'none',
        });
      });
    },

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
        hasStreamingContent: false,
        scrollToId: 'msg-' + userMsg.id,
      });
      this._saveHistory();

      // 调用业务后端 AI 代理接口
      this._callAiAPI(query);
    },

    // ==================== 后端 AI 代理接口调用 ====================

    _callAiAPI(query) {
      const that = this;
      const componentRequestId = 'component-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      let transportRequestId = '';
      debugLog('[AI assistant][component] send query', {
        componentRequestId: componentRequestId,
        query: query,
      });

      // 先创建 AI 占位消息；后端返回后在原位置写入答案
      const aiMsgId = ++that.data._msgId;
      const aiMsg = {
        id: aiMsgId,
        role: 'ai',
        content: '',
        time: that._formatTime(),
        _streaming: true,
      };
      that.setData({
        messages: [...that.data.messages, aiMsg],
        scrollToId: 'msg-' + aiMsgId,
      });
      debugLog('[AI assistant][component] placeholder created', {
        componentRequestId: componentRequestId,
        aiMsgId: aiMsgId,
        currentMessageCount: that.data.messages.length,
      });

      let settled = false;
      let streamedContent = '';

      function updateStreamingMessage(chunk) {
        if (settled || chunk === undefined || chunk === null) return;

        streamedContent += String(chunk);
        debugLog('[AI assistant][component] receive chunk', {
          componentRequestId: componentRequestId,
          transportRequestId: transportRequestId,
          aiMsgId: aiMsgId,
          chunk: String(chunk),
          streamedLength: streamedContent.length,
        });
        var hasDisplayContent = false;
        const newMessages = that.data.messages.map(function (message) {
          if (message.id !== aiMsgId) return message;
          var view = buildAssistantMessageView(streamedContent, message);
          hasDisplayContent = !!(view.content || view.reasoning);
          return {
            id: message.id,
            role: 'ai',
            content: view.content,
            html: view.html,
            reasoning: view.reasoning,
            reasoningHtml: view.reasoningHtml,
            reasoningExpanded: view.reasoningExpanded,
            time: message.time,
            _streaming: true,
          };
        });
        that.setData({
          messages: newMessages,
          hasStreamingContent: hasDisplayContent,
          scrollToId: 'msg-bottom',
        });
      }

      function finalizeWith(content) {
        if (settled) return;
        settled = true;
        debugLog('[AI assistant][component] finalize response', {
          componentRequestId: componentRequestId,
          transportRequestId: transportRequestId,
          aiMsgId: aiMsgId,
          content: content,
          streamedContent: streamedContent,
        });
        content = content || streamedContent;
        if (!content && !streamedContent) {
          debugWarn('[AI assistant][component] completed without content', {
            componentRequestId: componentRequestId,
            transportRequestId: transportRequestId,
            aiMsgId: aiMsgId,
            incomingContent: content,
            streamedContent: streamedContent,
          });
        }
        const finalView = buildAssistantMessageView(content, null);
        const finalContent = finalView.content || '（AI 未返回内容）';
        const newMessages = that.data.messages.map(function (message) {
          if (message.id !== aiMsgId) return message;
          var view = finalView.reasoning ? finalView : buildAssistantMessageView(finalContent, message);
          return {
            id: message.id,
            role: 'ai',
            content: view.content || finalContent,
            html: view.html || markdownToHtml(finalContent),
            reasoning: view.reasoning,
            reasoningHtml: view.reasoningHtml,
            reasoningExpanded: message.reasoningExpanded === true,
            time: message.time,
          };
        });
        that.setData({
          messages: newMessages,
          loading: false,
          hasStreamingContent: !!(finalContent || finalView.reasoning),
          scrollToId: 'msg-' + aiMsgId,
        });
        that._saveHistory();
      }

      function failWith(err) {
        if (settled) return;
        settled = true;
        console.error('[AI assistant][component] backend AI request failed:', {
          componentRequestId: componentRequestId,
          transportRequestId: transportRequestId,
          aiMsgId: aiMsgId,
          error: err,
        });
        const newMessages = that.data.messages.filter(function (message) {
          return message.id !== aiMsgId;
        });
        that.setData({ messages: newMessages, loading: false, hasStreamingContent: false });

        let message = (err && err.message) || 'AI 服务暂不可用，请稍后重试';
        if (err && err.errMsg && err.errMsg.indexOf('timeout') > -1) {
          message = 'AI 响应超时，请简化问题后重试';
        }
        that._handleError(message);
      }

      const handlers = {
        onChunk: updateStreamingMessage,
        onComplete: finalizeWith,
        onError: failWith,
      };

      try {
        if (typeof aiService.sendMessageStream === 'function') {
          debugLog('[AI assistant][component] use stream transport', {
            componentRequestId: componentRequestId,
            aiMsgId: aiMsgId,
          });
          const streamRequest = aiService.sendMessageStream(query, handlers);
          transportRequestId = streamRequest && streamRequest.__aiRequestId ? streamRequest.__aiRequestId : '';
          debugLog('[AI assistant][component] stream transport started', {
            componentRequestId: componentRequestId,
            transportRequestId: transportRequestId,
            aiMsgId: aiMsgId,
            hasCatch: !!(streamRequest && typeof streamRequest.catch === 'function'),
          });
          // Some stream implementations also return a Promise for transport errors.
          if (streamRequest && typeof streamRequest.catch === 'function') {
            streamRequest.catch(failWith);
          }
          return;
        }

        // Keep the previous request path available while the stream service rolls out.
        debugWarn('[AI assistant][component] fallback to legacy transport', {
          componentRequestId: componentRequestId,
          aiMsgId: aiMsgId,
        });
        aiService.sendMessage(query).then(function (result) {
          finalizeWith(result && result.answer);
        }).catch(failWith);
      } catch (err) {
        failWith(err);
      }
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
            const emptySession = createEmptySession();
            that.setData({
              messages: [],
              sessions: [emptySession],
              currentSessionId: emptySession.id,
              sessionPanelVisible: false,
              inputValue: '',
              hasStreamingContent: false,
              uploadedFile: null,
              uploadingFile: false,
              _msgId: 0,
            });
            wx.removeStorageSync(AI_CONFIG.STORAGE_KEY_MESSAGES);
            wx.removeStorageSync(getSessionStorageKey());
            wx.removeStorageSync(getCurrentSessionStorageKey());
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
        const savedSessions = wx.getStorageSync(getSessionStorageKey());
        const savedCurrentSessionId = wx.getStorageSync(getCurrentSessionStorageKey());
        const saved = wx.getStorageSync(AI_CONFIG.STORAGE_KEY_MESSAGES);
        let sessions = [];
        let currentSessionId = '';

        if (savedSessions && Array.isArray(savedSessions) && savedSessions.length) {
          sessions = savedSessions.map(normalizeSession).slice(0, SESSION_LIMIT);
          currentSessionId = savedCurrentSessionId || sessions[0].id;
        } else if (saved && Array.isArray(saved) && saved.length) {
          const messages = normalizeStoredMessages(saved);
          const legacySession = buildSessionRecord({ id: createSessionId() }, messages);
          sessions = [legacySession];
          currentSessionId = legacySession.id;
        } else {
          const emptySession = createEmptySession();
          sessions = [emptySession];
          currentSessionId = emptySession.id;
        }

        let currentSession = sessions.find(function (session) {
          return session.id === currentSessionId;
        });
        if (!currentSession) {
          currentSession = sessions[0];
          currentSessionId = currentSession.id;
        }

        const messages = normalizeStoredMessages(currentSession.messages);
        this.setData({
          sessions: sessions,
          currentSessionId: currentSessionId,
          messages: messages,
          _msgId: getMaxMessageId(messages),
        });
      } catch (e) {
        console.error('[AI助手] 加载历史失败:', e);
      }
    },

    _saveHistory() {
      try {
        const snapshot = upsertCurrentSession(this.data.sessions, this.data.currentSessionId, this.data.messages);
        const messages = normalizeStoredMessages(this.data.messages);
        this.setData({
          sessions: snapshot.sessions,
          currentSessionId: snapshot.currentSessionId,
        });
        wx.setStorageSync(AI_CONFIG.STORAGE_KEY_MESSAGES, messages);
        wx.setStorageSync(getSessionStorageKey(), snapshot.sessions);
        wx.setStorageSync(getCurrentSessionStorageKey(), snapshot.currentSessionId);
      } catch (e) {
        console.error('[AI助手] 保存历史失败:', e);
      }
    },

    // ==================== 工具方法 ====================

    _getFileName(filePath) {
      if (!filePath) return '未命名文件';
      const normalizedPath = String(filePath).replace(/\\/g, '/');
      return normalizedPath.split('/').pop() || '未命名文件';
    },

    _formatFileSize(size) {
      const bytes = Number(size);
      if (!Number.isFinite(bytes) || bytes <= 0) return '';
      if (bytes < 1024) return bytes + 'B';
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + 'KB';
      return (bytes / 1024 / 1024).toFixed(1) + 'MB';
    },

    _formatTime() {
      const now = new Date();
      const h = now.getHours().toString().padStart(2, '0');
      const m = now.getMinutes().toString().padStart(2, '0');
      return h + ':' + m;
    },
  },
});
