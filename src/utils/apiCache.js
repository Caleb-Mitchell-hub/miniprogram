"use strict";
/**
 * API缓存层
 * 减少重复的API调用，提高性能
 */

var CACHE_DURATION = 5 * 60 * 1000; // 默认缓存5分钟

var cache = {};

/**
 * 设置缓存
 * @param {string} key 缓存键
 * @param {*} data 缓存数据
 * @param {number} duration 缓存时长(ms)
 */
function set(key, data, duration) {
    cache[key] = {
        data: data,
        expireTime: Date.now() + (duration || CACHE_DURATION),
    };
}

/**
 * 获取缓存
 * @param {string} key 缓存键
 * @returns {*} 缓存数据或null
 */
function get(key) {
    var item = cache[key];
    if (!item) return null;
    if (Date.now() > item.expireTime) {
        delete cache[key];
        return null;
    }
    return item.data;
}

/**
 * 删除缓存
 * @param {string} key 缓存键
 */
function remove(key) {
    delete cache[key];
}

/**
 * 清空所有缓存
 */
function clear() {
    cache = {};
}

/**
 * 带缓存的API调用
 * @param {string} key 缓存键
 * @param {Function} apiFunc API函数
 * @param {number} duration 缓存时长(ms)
 * @returns {Promise}
 */
function getWithCache(key, apiFunc, duration) {
    var cached = get(key);
    if (cached) {
        return Promise.resolve(cached);
    }
    return apiFunc().then(function(data) {
        set(key, data, duration);
        return data;
    });
}

/**
 * 常用数据的缓存键生成
 */
var CacheKeys = {
    WAREHOUSES: 'common_warehouses',
    ACCOUNTS: 'common_accounts',
    SUPPLIERS: 'common_suppliers',
    CUSTOMERS: 'common_customers',
    PRODUCTS: 'common_products',
    DICTIONARIES: 'common_dictionaries',
    USER_INFO: 'user_info',
};

module.exports = {
    set: set,
    get: get,
    remove: remove,
    clear: clear,
    getWithCache: getWithCache,
    CacheKeys: CacheKeys,
    CACHE_DURATION: CACHE_DURATION,
};