const assert = require('assert');
/*

test('sendMessage resolves the final workflow answer for legacy consumers', async () => {
  global.getApp = () => ({ globalData: { baseUrl: 'https://example.test', token: '' } });
  global.wx = {
    getStorageSync: () => '',
    request(options) {
      const task = {
        onChunkReceived(callback) {
          this.onChunk = callback;
        },
      };

      queueMicrotask(() => {
        if (task.onChunk) {
          task.onChunk({
            data: new TextEncoder().encode('event: workflow_finished\ndata: {"data":{"outputs":{"answer":"库存充足"}}}\n\n').buffer,
          });
        }
        options.success({ statusCode: 200, data: '' });
      });
      return task;
    },
  };

  delete require.cache[require.resolve('./ai')];
  const { sendMessage } = require('./ai');

  await assert.doesNotReject(async () => {
    assert.deepEqual(await sendMessage('查询库存'), { answer: '库存充足' });
  });
});
*/

function loadModule() {
  delete require.cache[require.resolve('./ai')];
  return require('./ai');
}

function createWxMock(chunks, response) {
  return {
    getStorageSync: () => '',
    request(options) {
      const task = {
        onChunkReceived(callback) {
          this.onChunk = callback;
        },
      };

      queueMicrotask(() => {
        chunks.forEach((chunk) => {
          if (task.onChunk) {
            task.onChunk({
              data: new TextEncoder().encode(chunk).buffer,
            });
          }
        });
        options.success(response || { statusCode: 200, data: '' });
      });

      return task;
    },
  };
}

async function testSendMessageStream() {
  global.getApp = () => ({ globalData: { baseUrl: 'https://example.test', token: 'token-1' } });
  global.wx = createWxMock([
    'event: message\ndata: {"answer":"hello "}\n\n',
    'event: workflow_finished\ndata: {"data":{"outputs":{"answer":"world"}}}\n\n',
  ]);

  const { sendMessageStream } = loadModule();
  const deltas = [];

  await new Promise((resolve, reject) => {
    sendMessageStream('test query', {
      onChunk(text) {
        deltas.push(text);
      },
      onComplete(answer, result) {
        try {
          assert.deepStrictEqual(deltas, ['hello ', 'world']);
          assert.strictEqual(answer, 'hello world');
          assert.deepStrictEqual(result, { answer: 'hello world' });
          resolve();
        } catch (error) {
          reject(error);
        }
      },
      onError: reject,
    });
  });
}

async function testSendMessage() {
  global.getApp = () => ({ globalData: { baseUrl: 'https://example.test', token: '' } });
  global.wx = createWxMock([
    'event: workflow_finished\ndata: {"data":{"outputs":{"answer":"inventory ok"}}}\n\n',
  ]);

  const { sendMessage } = loadModule();
  const result = await sendMessage('check inventory');
  assert.deepStrictEqual(result, { answer: 'inventory ok' });
}

async function testWorkflowFinishedDoesNotDuplicateStreamedText() {
  global.getApp = () => ({ globalData: { baseUrl: 'https://example.test', token: '' } });
  global.wx = createWxMock([
    'data: {"event":"text_chunk","data":{"text":"hello "}}\n\n',
    'data: {"event":"text_chunk","data":{"text":"world"}}\n\n',
    'data: {"event":"workflow_finished","data":{"outputs":{"answer":"hello world"}}}\n\n',
  ]);

  const { sendMessageStream } = loadModule();
  const deltas = [];

  await new Promise((resolve, reject) => {
    sendMessageStream('test query', {
      onChunk(text) {
        deltas.push(text);
      },
      onComplete(answer, result) {
        try {
          assert.deepStrictEqual(deltas, ['hello ', 'world']);
          assert.strictEqual(answer, 'hello world');
          assert.deepStrictEqual(result, { answer: 'hello world' });
          resolve();
        } catch (error) {
          reject(error);
        }
      },
      onError: reject,
    });
  });
}

async function testStreamDiagnostics() {
  const logs = [];
  global.getApp = () => ({
    globalData: {
      baseUrl: 'https://example.test',
      token: '',
      log() {
        logs.push(Array.prototype.slice.call(arguments));
      },
    },
  });
  global.wx = createWxMock([
    'data: {"event":"node_finished","workflow_run_id":"run-1","task_id":"task-1","data":{"node_type":"llm","title":"query优化","status":"succeeded","outputs":{"text":"ok"}}}\n\n',
    'data: {"event":"workflow_finished","workflow_run_id":"run-1","task_id":"task-1","data":{"status":"failed","outputs":{},"error":"got invalid js"}}\n\n',
  ]);

  const { sendMessageStream } = loadModule();

  await new Promise((resolve, reject) => {
    sendMessageStream('diagnostic query', {
      onComplete() {
        try {
          const labels = logs.map((entry) => entry[0]);
          assert.ok(labels.includes('[AI assistant][stream] request start'));
          assert.ok(labels.includes('[AI assistant][stream] event summary'));
          assert.ok(labels.includes('[AI assistant][stream] request finish'));

          const eventSummary = logs.find((entry) => entry[0] === '[AI assistant][stream] event summary' && entry[1].difyEvent === 'workflow_finished');
          assert.ok(eventSummary, 'workflow_finished summary should be logged');
          assert.strictEqual(eventSummary[1].requestId.startsWith('ai-'), true);
          assert.strictEqual(eventSummary[1].workflowRunId, 'run-1');
          assert.strictEqual(eventSummary[1].workflowStatus, 'failed');
          assert.strictEqual(eventSummary[1].error, 'got invalid js');

          const finishLog = logs.find((entry) => entry[0] === '[AI assistant][stream] request finish');
          assert.ok(finishLog, 'request finish should be logged');
          assert.strictEqual(finishLog[1].lastDifyEvent, 'workflow_finished');
          assert.strictEqual(finishLog[1].lastWorkflowStatus, 'failed');
          resolve();
        } catch (error) {
          reject(error);
        }
      },
      onError: reject,
    });
  });
}

Promise.resolve()
  .then(testSendMessageStream)
  .then(testSendMessage)
  .then(testWorkflowFinishedDoesNotDuplicateStreamedText)
  .then(testStreamDiagnostics)
  .then(() => {
    console.log('ai service tests passed');
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
