const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const componentPath = path.join(__dirname, 'ai-assistant.js');
const componentSource = fs.readFileSync(componentPath, 'utf8');
let definition;
let saveCount = 0;
let streamChunks = ['first ', 'second'];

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
      return { AI_CONFIG: { STORAGE_KEY_MESSAGES: 'test', MAX_HISTORY_MESSAGES: 50 } };
    }
    throw new Error('Unexpected module: ' + request);
  },
  console,
  setTimeout,
  wx: {
    showToast() {},
    getStorageSync() { return null; },
    setStorageSync() {},
    removeStorageSync() {},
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
