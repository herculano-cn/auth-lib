"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthLib = void 0;
const keycloak_client_1 = require("../clients/keycloak-client");
const cache_provider_1 = require("./cache-provider");
const permission_matrix_1 = require("./permission-matrix");
const express_middleware_1 = require("../middleware/express-middleware");
class AuthLib {
    constructor(config) {
        this.config = config;
        this.keycloakClient = new keycloak_client_1.KeycloakClient(config.keycloak);
        this.cache = cache_provider_1.CacheFactory.create(config.cache || { type: 'memory' });
        this.permissionMatrix = new permission_matrix_1.PermissionMatrix(config.permissions);
        if (config.contextService) {
            // Carregar serviço de contexto dinamicamente
            try {
                const ContextServiceClass = require(config.contextService);
                this.contextService = new ContextServiceClass();
            }
            catch (error) {
                console.warn(`Serviço de contexto não encontrado: ${config.contextService}`);
            }
        }
    }
    async authenticate(token) {
        // 1. Verificar cache primeiro
        const cacheKey = `user:${token}`;
        const cached = await this.cache.get(cacheKey);
        if (cached)
            return cached;
        // 2. Validar com Keycloak
        const tokenInfo = await this.keycloakClient.verifyToken(token);
        const user = this.mapToUser(tokenInfo);
        // 3. Aplicar composição de roles
        user.roles = this.permissionMatrix.applyRoleComposition(user);
        // 4. Armazenar no cache
        const ttl = this.config.cache?.ttl || 900; // 15 minutos padrão
        await this.cache.set(cacheKey, user, ttl * 1000);
        return user;
    }
    hasPermission(user, resource, action, context) {
        // 1. Verificar permissões simples primeiro
        const hasGlobalPermission = this.permissionMatrix.check(user.roles, resource, action);
        if (hasGlobalPermission)
            return true;
        // 2. Verificar permissões contextuais se necessário
        if (this.contextService && context) {
            // Para permissões contextuais, precisamos enriquecer o usuário
            // Isso será feito de forma assíncrona quando necessário
            return false; // Por enquanto, retorna false para contextuais
        }
        return false;
    }
    async enrichUserContext(user, context) {
        if (!this.contextService) {
            throw new Error('Serviço de contexto não configurado');
        }
        return await this.contextService.enrichContext(user, context);
    }
    hasContextService() {
        return !!this.contextService;
    }
    // Middleware factories
    middleware(options) {
        const expressMiddleware = new express_middleware_1.ExpressMiddleware(this, options);
        return {
            authenticate: () => expressMiddleware.authenticate(),
            requireRole: (roles) => expressMiddleware.requireRole(roles),
            requirePermission: (resource, action) => expressMiddleware.requirePermission(resource, action),
            requireAnyPermission: (permissions) => expressMiddleware.requireAnyPermission(permissions),
            requireAllPermissions: (permissions) => expressMiddleware.requireAllPermissions(permissions),
            enrichUser: () => expressMiddleware.enrichUser(),
        };
    }
    // Utilitários
    async getUserInfo(token) {
        return await this.keycloakClient.getUserInfo(token);
    }
    async refreshToken(refreshToken) {
        return await this.keycloakClient.refreshToken(refreshToken);
    }
    clearUserCache(userId) {
        return this.cache.delete(`user:${userId}`);
    }
    mapToUser(tokenInfo) {
        const roles = [
            ...(tokenInfo.realm_access?.roles || []),
            ...(tokenInfo.resource_access?.[this.config.keycloak.clientId]?.roles || []),
        ];
        return {
            id: tokenInfo.sub,
            email: tokenInfo.email,
            username: tokenInfo.preferred_username,
            roles,
            attributes: {
                ...tokenInfo,
            },
        };
    }
}
exports.AuthLib = AuthLib;
//# sourceMappingURL=auth-lib.js.map