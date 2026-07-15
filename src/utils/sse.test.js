const assert = require('assert');
/*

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
*/

const { SseParser } = require('./sse');

function testSplitChunks() {
  const parser = new SseParser();

  assert.deepStrictEqual(
    parser.push('event: workflow_finished\ndata: {"data":{"outputs":{"ans'),
    [],
  );

  assert.deepStrictEqual(
    parser.push('wer":"inventory ok"}}}\n\n'),
    [
      {
        event: 'workflow_finished',
        data: { data: { outputs: { answer: 'inventory ok' } } },
        raw: '{"data":{"outputs":{"answer":"inventory ok"}}}',
      },
    ],
  );
}

function testMultiLineData() {
  const parser = new SseParser();

  assert.deepStrictEqual(
    parser.push('event: message\ndata: {"answer":"first"}\ndata: {"answer":"second"}\n\n'),
    [
      {
        event: 'message',
        data: [{ answer: 'first' }, { answer: 'second' }],
        raw: '{"answer":"first"}\n{"answer":"second"}',
      },
    ],
  );
}

testSplitChunks();
testMultiLineData();
console.log('sse parser tests passed');

/*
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
*/
