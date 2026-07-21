/**
 * 环境配置（单一来源）.js 镜像版
 *
 * 与 env.ts 完全一致。请勿在 .ts / .js 之外另起一份硬编码。
 */

var ENV_CONFIG = {
    DEBUG: true,
    INTERNAL_URL: 'http://172.177.3.43:8093',
    EXTERNAL_URL: 'http://112.74.98.147:8093'
};
Object.defineProperty(ENV_CONFIG, 'baseUrl', {
    get: function () {
        return ENV_CONFIG.DEBUG ? ENV_CONFIG.INTERNAL_URL : ENV_CONFIG.EXTERNAL_URL;
    },
    enumerable: true,
    configurable: false
});

module.exports = {
    ENV_CONFIG: ENV_CONFIG,
    BASE_URL: ENV_CONFIG.baseUrl
};
