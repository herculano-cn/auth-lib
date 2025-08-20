"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpressMiddleware = void 0;
class ExpressMiddleware {
    constructor(authLib, options = {}) {
        this.authLib = authLib;
        this.options = {
            userProperty: 'user',
            onUnauthorized: (req, res) => {
                res.status(401).json({ error: 'Não autorizado' });
            },
            onForbidden: (req, res) => {
                res.status(403).json({ error: 'Acesso negado' });
            },
            ...options,
        };
    }
    authenticate() {
        return async (req, res, next) => {
            try {
                const token = this.extractToken(req);
                if (!token) {
                    return this.options.onUnauthorized(req, res);
                }
                const user = await this.authLib.authenticate(token);
                req.user = user;
                req.authContext = { user, token, permissions: [] };
                next();
            }
            catch (error) {
                console.error('Erro na autenticação:', error);
                return this.options.onUnauthorized(req, res);
            }
        };
    }
    requireRole(roles) {
        const requiredRoles = Array.isArray(roles) ? roles : [roles];
        return (req, res, next) => {
            if (!req.user) {
                return this.options.onUnauthorized(req, res);
            }
            const hasRole = requiredRoles.some(role => req.user.roles.includes(role));
            if (!hasRole) {
                return this.options.onForbidden(req, res);
            }
            next();
        };
    }
    requirePermission(resource, action) {
        return (req, res, next) => {
            if (!req.user) {
                return this.options.onUnauthorized(req, res);
            }
            const context = this.extractContext(req);
            const hasPermission = this.authLib.hasPermission(req.user, resource, action, context);
            if (!hasPermission) {
                return this.options.onForbidden(req, res);
            }
            next();
        };
    }
    requireAnyPermission(permissions) {
        return (req, res, next) => {
            if (!req.user) {
                return this.options.onUnauthorized(req, res);
            }
            const context = this.extractContext(req);
            const hasAnyPermission = permissions.some(({ resource, action }) => this.authLib.hasPermission(req.user, resource, action, context));
            if (!hasAnyPermission) {
                return this.options.onForbidden(req, res);
            }
            next();
        };
    }
    requireAllPermissions(permissions) {
        return (req, res, next) => {
            if (!req.user) {
                return this.options.onUnauthorized(req, res);
            }
            const context = this.extractContext(req);
            const hasAllPermissions = permissions.every(({ resource, action }) => this.authLib.hasPermission(req.user, resource, action, context));
            if (!hasAllPermissions) {
                return this.options.onForbidden(req, res);
            }
            next();
        };
    }
    enrichUser() {
        return async (req, res, next) => {
            if (!req.user) {
                return this.options.onUnauthorized(req, res);
            }
            try {
                const context = this.extractContext(req);
                if (context && this.authLib.hasContextService()) {
                    const enrichedUser = await this.authLib.enrichUserContext(req.user, context);
                    req.user = enrichedUser;
                }
                next();
            }
            catch (error) {
                console.error('Erro ao enriquecer usuário:', error);
                next(); // Continua mesmo com erro
            }
        };
    }
    extractToken(req) {
        if (this.options.tokenExtractor) {
            return this.options.tokenExtractor(req);
        }
        // Extração padrão: Bearer token do header Authorization
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            return authHeader.substring(7);
        }
        // Extração de cookie
        if (req.cookies?.access_token) {
            return req.cookies.access_token;
        }
        // Extração de query parameter
        if (req.query?.token) {
            return req.query.token;
        }
        return null;
    }
    extractContext(req) {
        return {
            orgId: req.headers['x-org-id'] || req.query?.orgId || req.body?.orgId,
            orgType: req.headers['x-org-type'] || req.query?.orgType || req.body?.orgType,
            projectId: req.headers['x-project-id'] || req.query?.projectId || req.body?.projectId,
            // Adicione outros contextos conforme necessário
        };
    }
}
exports.ExpressMiddleware = ExpressMiddleware;
//# sourceMappingURL=express-middleware.js.map