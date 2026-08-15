const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const componentPath = path.join(__dirname, 'ai-assistant.js');
const componentSource = fs.readFileSync(componentPath, 'utf8');
let definition;
let saveCount = 0;
let streamChunks = ['first ', 'second'];
let mockStorage = {};
let removedStorageKeys = [];

const aiService = {
  sendMessageStream(query, handlers) {
    assert.strictEqual(query, 'test query');
    streamChunks.forEach((chunk) => handlers.onChunk(chunk));
    handlers.onComplete();
  },
};

const apiService = {
  uploadAiAssistantFile(filePath, fileName) {
    assert.strictEqual(filePath, '/tmp/report.pdf');
    assert.strictEqual(fileName, 'report.pdf');
    return Promise.resolve({
      id: 12,
      fileName: 'report.pdf',
      fileUrl: '/api/attachment/download/12',
      fileSize: 2048,
      fileType: '.pdf',
    });
  },
};

vm.runInNewContext(componentSource, {
  Component(config) {
    definition = config;
  },
  require(request) {
    if (request === '../../services/ai') return aiService;
    if (request === '../../services/api') return apiService;
    if (request === '../../config/ai') {
      return {
        AI_CONFIG: {
          STORAGE_KEY_MESSAGES: 'test',
          STORAGE_KEY_SESSIONS: 'test_sessions',
          STORAGE_KEY_CURRENT_SESSION: 'test_current_session',
          MAX_HISTORY_MESSAGES: 50,
        },
      };
    }
    throw new Error('Unexpected module: ' + request);
  },
  console,
  setTimeout,
  wx: {
    showToast() {},
    getStorageSync(key) { return mockStorage[key]; },
    setStorageSync(key, value) { mockStorage[key] = value; },
    removeStorageSync(key) { removedStorageKeys.push(key); delete mockStorage[key]; },
    showLoading() {},
    hideLoading() {},
  },
});

const instance = {
  data: { messages: [], _msgId: 0, loading: true, hasStreamingContent: false, scrollToId: '' },
  setData(update) {
    Object.assign(this.data, update);
  },
  _formatTime() {
    return '12:00';
  },
  _saveHistory() {
    saveCount += 1;
  },
  _handleError(message) {
    throw new Error('Unexpected stream failure: ' + message);
  },
};

definition.methods._callAiAPI.call(instance, 'test query');

assert.strictEqual(instance.data.messages.length, 1);
assert.strictEqual(instance.data.messages[0].content, 'first second');
assert.ok(instance.data.messages[0].html.includes('first second'));
assert.strictEqual(instance.data.messages[0]._streaming, undefined);
assert.strictEqual(instance.data.loading, false);
assert.strictEqual(instance.data.hasStreamingContent, true);
assert.strictEqual(saveCount, 1);

streamChunks = [
  '<think>User greeted the assistant. Reply briefly.</think>',
  'Hello, how can I help?',
];
saveCount = 0;
const thinkInstance = {
  data: { messages: [], _msgId: 0, loading: true, hasStreamingContent: false, scrollToId: '' },
  setData(update) {
    Object.assign(this.data, update);
  },
  _formatTime() {
    return '12:01';
  },
  _saveHistory() {
    saveCount += 1;
  },
  _handleError(message) {
    throw new Error('Unexpected stream failure: ' + message);
  },
};

definition.methods._callAiAPI.call(thinkInstance, 'test query');

assert.strictEqual(thinkInstance.data.messages.length, 1);
assert.strictEqual(thinkInstance.data.messages[0].content, 'Hello, how can I help?');
assert.strictEqual(thinkInstance.data.messages[0].content.includes('<think>'), false);
assert.strictEqual(thinkInstance.data.messages[0].reasoning, 'User greeted the assistant. Reply briefly.');
assert.ok(thinkInstance.data.messages[0].html.includes('Hello, how can I help?'));
assert.strictEqual(thinkInstance.data.messages[0].reasoningExpanded, false);
assert.strictEqual(thinkInstance.data.loading, false);
assert.strictEqual(thinkInstance.data.hasStreamingContent, true);
assert.strictEqual(saveCount, 1);

mockStorage = {
  test: [
    { id: 1, role: 'user', content: 'legacy question', time: '10:00' },
    { id: 2, role: 'ai', content: 'legacy answer', time: '10:01' },
  ],
};
const loadInstance = {
  data: { messages: [], sessions: [], currentSessionId: '', sessionPanelVisible: false, _msgId: 0 },
  setData(update) {
    Object.assign(this.data, update);
  },
};

definition.methods.loadHistory.call(loadInstance);

assert.strictEqual(loadInstance.data.sessions.length, 1);
assert.strictEqual(loadInstance.data.currentSessionId, loadInstance.data.sessions[0].id);
assert.strictEqual(loadInstance.data.messages[0].content, 'legacy question');
assert.strictEqual(loadInstance.data._msgId, 2);

mockStorage = {};
const sessionInstance = {
  data: {
    messages: [
      { id: 1, role: 'user', content: 'old topic', time: '11:00' },
      { id: 2, role: 'ai', content: 'old answer', time: '11:01' },
    ],
    sessions: [{ id: 'session-old', title: 'old topic', updatedAt: 1, updatedTime: '11:01', messages: [] }],
    currentSessionId: 'session-old',
    sessionPanelVisible: true,
    inputValue: 'draft',
    loading: false,
    hasStreamingContent: true,
    uploadedFile: { id: 1 },
    uploadingFile: false,
    _msgId: 2,
  },
  setData(update) {
    Object.assign(this.data, update);
  },
  _formatTime() {
    return '11:02';
  },
  _saveHistory: definition.methods._saveHistory,
};

definition.methods.onCreateSession.call(sessionInstance);

assert.strictEqual(sessionInstance.data.messages.length, 0);
assert.strictEqual(sessionInstance.data.inputValue, '');
assert.strictEqual(sessionInstance.data.uploadedFile, null);
assert.strictEqual(sessionInstance.data.sessionPanelVisible, false);
assert.strictEqual(sessionInstance.data.sessions.length, 2);
assert.strictEqual(sessionInstance.data.sessions[1].messages[0].content, 'old topic');
assert.notStrictEqual(sessionInstance.data.currentSessionId, 'session-old');
assert.strictEqual(mockStorage.test_sessions.length, 2);
assert.strictEqual(mockStorage.test_current_session, sessionInstance.data.currentSessionId);

const selectInstance = {
  data: {
    messages: [],
    sessions: [
      { id: 'session-a', title: 'A', updatedAt: 1, updatedTime: '10:00', messages: [{ id: 1, role: 'user', content: 'A message', time: '10:00' }] },
      { id: 'session-b', title: 'B', updatedAt: 2, updatedTime: '10:05', messages: [{ id: 5, role: 'user', content: 'B message', time: '10:05' }] },
    ],
    currentSessionId: 'session-a',
    sessionPanelVisible: true,
    inputValue: 'draft',
    loading: false,
    hasStreamingContent: true,
    uploadedFile: { id: 2 },
    uploadingFile: false,
    _msgId: 1,
  },
  setData(update) {
    Object.assign(this.data, update);
  },
  _saveHistory: definition.methods._saveHistory,
};

definition.methods.onSelectSession.call(selectInstance, { currentTarget: { dataset: { id: 'session-b' } } });

assert.strictEqual(selectInstance.data.currentSessionId, 'session-b');
assert.strictEqual(selectInstance.data.messages[0].content, 'B message');
assert.strictEqual(selectInstance.data.inputValue, '');
assert.strictEqual(selectInstance.data.uploadedFile, null);
assert.strictEqual(selectInstance.data.sessionPanelVisible, false);
assert.strictEqual(selectInstance.data._msgId, 5);

const uploadInstance = {
  data: { uploadedFile: null, uploadingFile: false },
  setData(update) {
    Object.assign(this.data, update);
  },
  _getFileName: definition.methods._getFileName,
  _formatFileSize: definition.methods._formatFileSize,
};

definition.methods._uploadSelectedFile.call(uploadInstance, {
  path: '/tmp/report.pdf',
  name: 'report.pdf',
  size: 2048,
}).then(() => {
  assert.strictEqual(uploadInstance.data.uploadingFile, false);
  assert.strictEqual(uploadInstance.data.uploadedFile.id, 12);
  assert.strictEqual(uploadInstance.data.uploadedFile.fileName, 'report.pdf');
  assert.strictEqual(uploadInstance.data.uploadedFile.fileSizeText, '2.0KB');
  console.log('ai-assistant tests passed');
}).catch((err) => {
  console.error(err);
  process.exit(1);
});
