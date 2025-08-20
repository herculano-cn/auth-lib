"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CacheFactory = exports.RedisCacheProvider = exports.MemoryCacheProvider = void 0;
class MemoryCacheProvider {
    constructor() {
        this.cache = new Map();
    }
    async get(key) {
        const item = this.cache.get(key);
        if (!item)
            return null;
        if (Date.now() > item.expires) {
            this.cache.delete(key);
            return null;
        }
        return item.value;
    }
    async set(key, value, ttl = 900000) {
        const expires = Date.now() + ttl;
        this.cache.set(key, { value, expires });
    }
    async delete(key) {
        this.cache.delete(key);
    }
    async clear() {
        this.cache.clear();
    }
}
exports.MemoryCacheProvider = MemoryCacheProvider;
class RedisCacheProvider {
    constructor(url) {
        this.connected = false;
        this.redis = require('redis');
    }
    async getClient() {
        if (!this.connected) {
            this.redis = this.redis.createClient({ url: this.redis });
            await this.redis.connect();
            this.connected = true;
        }
        return this.redis;
    }
    async get(key) {
        const client = await this.getClient();
        const value = await client.get(key);
        return value ? JSON.parse(value) : null;
    }
    async set(key, value, ttl = 900) {
        const client = await this.getClient();
        await client.setEx(key, ttl, JSON.stringify(value));
    }
    async delete(key) {
        const client = await this.getClient();
        await client.del(key);
    }
    async clear() {
        const client = await this.getClient();
        await client.flushDb();
    }
}
exports.RedisCacheProvider = RedisCacheProvider;
class CacheFactory {
    static create(config) {
        switch (config.type) {
            case 'redis':
                if (!config.url) {
                    throw new Error('URL do Redis é obrigatória');
                }
                return new RedisCacheProvider(config.url);
            case 'memory':
            default:
                return new MemoryCacheProvider();
        }
    }
}
exports.CacheFactory = CacheFactory;
//# sourceMappingURL=cache-provider.js.map