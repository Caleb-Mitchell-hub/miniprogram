const test = require('node:test');
const assert = require('node:assert/strict');

const { SseParser } = require('./sse');

test('reassembles SSE records split across chunks', () => {
  const parser = new SseParser();

  assert.deepEqual(parser.push('event: workflow_finished\ndata: {"data":{"outputs":{"ans'), []);

  assert.deepEqual(parser.push('wer":"库存充足"}}}\n\n'), [
    {
      event: 'workflow_finished',
      data: { data: { outputs: { answer: '库存充足' } } },
      raw: '{"data":{"outputs":{"answer":"库存充足"}}}',
    },
  ]);
});

test('extracts an event when SSE data spans multiple lines', () => {
  const parser = new SseParser();

  assert.deepEqual(parser.push('event: message\ndata: {"answer":"第一行"}\ndata: {"answer":"第二行"}\n\n'), [
    {
      event: 'message',
      data: [{ answer: '第一行' }, { answer: '第二行' }],
      raw: '{"answer":"第一行"}\n{"answer":"第二行"}',
    },
  ]);
});
