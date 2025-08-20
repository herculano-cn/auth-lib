import { CacheConfig } from '../types';
export interface CacheProvider {
    get(key: string): Promise<any>;
    set(key: string, value: any, ttl?: number): Promise<void>;
    delete(key: string): Promise<void>;
    clear(): Promise<void>;
}
export declare class MemoryCacheProvider implements CacheProvider {
    private cache;
    get(key: string): Promise<any>;
    set(key: string, value: any, ttl?: number): Promise<void>;
    delete(key: string): Promise<void>;
    clear(): Promise<void>;
}
export declare class RedisCacheProvider implements CacheProvider {
    private redis;
    private connected;
    constructor(url: string);
    private getClient;
    get(key: string): Promise<any>;
    set(key: string, value: any, ttl?: number): Promise<void>;
    delete(key: string): Promise<void>;
    clear(): Promise<void>;
}
export declare class CacheFactory {
    static create(config: CacheConfig): CacheProvider;
}
//# sourceMappingURL=cache-provider.d.ts.map