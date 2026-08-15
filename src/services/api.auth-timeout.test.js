const assert = require('assert');
const path = require('path');

const apiPath = require.resolve('./api');
const requestPath = require.resolve('../utils/request');
const originalRequestModule = require.cache[requestPath];

const calls = [];

require.cache[requestPath] = {
  id: requestPath,
  filename: requestPath,
  loaded: true,
  exports: {
    post(url, data, options) {
      calls.push({ method: 'POST', url, data, options });
      return Promise.resolve({});
    },
    get(url, data, options) {
      calls.push({ method: 'GET', url, data, options });
      return Promise.resolve([]);
    },
    put() {
      throw new Error('Unexpected put call');
    },
    del() {
      throw new Error('Unexpected del call');
    },
  },
};

delete require.cache[apiPath];
const api = require('./api');

Promise.resolve()
  .then(() => api.login('alice', 'secret', 1))
  .then(() => api.loginByPhone('13800138000', 'secret'))
  .then(() => api.getTenants('acme'))
  .then(() => {
    assert.strictEqual(calls.length, 3);

    calls.forEach((call) => {
      assert.ok(call.options, `${call.url} should pass request options`);
      assert.strictEqual(call.options.timeout, 30000, `${call.url} should use 30000ms timeout`);
    });

    assert.deepStrictEqual(calls[0], {
      method: 'POST',
      url: '/api/auth/login',
      data: { username: 'alice', password: 'secret', tenantId: 1 },
      options: { timeout: 30000 },
    });
    assert.deepStrictEqual(calls[1], {
      method: 'POST',
      url: '/api/auth/login',
      data: { phone: '13800138000', password: 'secret' },
      options: { timeout: 30000 },
    });
    assert.deepStrictEqual(calls[2], {
      method: 'GET',
      url: '/api/auth/tenants',
      data: { keyword: 'acme' },
      options: { timeout: 30000 },
    });

    console.log('api auth timeout test passed');
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    delete require.cache[apiPath];
    if (originalRequestModule) {
      require.cache[requestPath] = originalRequestModule;
    } else {
      delete require.cache[requestPath];
    }
  });
