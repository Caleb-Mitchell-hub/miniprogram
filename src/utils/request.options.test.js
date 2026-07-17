const assert = require('assert');

const requestModulePath = require.resolve('./request');
delete require.cache[requestModulePath];

const capturedRequests = [];

global.getApp = () => ({
  globalData: {
    baseUrl: 'https://example.test',
    token: '',
    DEBUG: false,
  },
});

global.wx = {
  getStorageSync() {
    return '';
  },
  removeStorageSync() {},
  showLoading() {},
  hideLoading() {},
  showToast() {},
  reLaunch() {},
  request(options) {
    capturedRequests.push(options);
    options.success({
      statusCode: 200,
      data: {
        code: 200,
        data: { ok: true },
      },
    });
  },
};

const { get, post, put, del } = require('./request');

Promise.resolve()
  .then(() => post('/login', { phone: '13800138000', password: 'secret' }, { timeout: 30000, showLoading: false }))
  .then(() => get('/tenants', { keyword: 'acme' }, { timeout: 30000, showLoading: false }))
  .then(() => put('/profile', { realName: 'Alice' }, { timeout: 30000, showLoading: false }))
  .then(() => del('/items/1', { force: true }, { timeout: 30000, showLoading: false }))
  .then(() => {
    assert.strictEqual(capturedRequests.length, 4);
    assert.deepStrictEqual(capturedRequests[0].data, { phone: '13800138000', password: 'secret' });
    assert.deepStrictEqual(capturedRequests[1].data, { keyword: 'acme' });
    assert.deepStrictEqual(capturedRequests[2].data, { realName: 'Alice' });
    assert.deepStrictEqual(capturedRequests[3].data, { force: true });
    capturedRequests.forEach((request) => {
      assert.strictEqual(request.timeout, 30000);
    });
    console.log('request options test passed');
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
