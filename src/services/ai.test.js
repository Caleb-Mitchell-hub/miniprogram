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

Promise.resolve()
  .then(testSendMessageStream)
  .then(testSendMessage)
  .then(() => {
    console.log('ai service tests passed');
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
