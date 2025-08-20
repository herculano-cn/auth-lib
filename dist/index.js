"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpressMiddleware = exports.RedisCacheProvider = exports.MemoryCacheProvider = exports.CacheFactory = exports.PermissionMatrix = exports.KeycloakClient = exports.AuthLib = void 0;
// Exportações principais
var auth_lib_1 = require("./core/auth-lib");
Object.defineProperty(exports, "AuthLib", { enumerable: true, get: function () { return auth_lib_1.AuthLib; } });
// Componentes específicos (para uso avançado)
var keycloak_client_1 = require("./clients/keycloak-client");
Object.defineProperty(exports, "KeycloakClient", { enumerable: true, get: function () { return keycloak_client_1.KeycloakClient; } });
var permission_matrix_1 = require("./core/permission-matrix");
Object.defineProperty(exports, "PermissionMatrix", { enumerable: true, get: function () { return permission_matrix_1.PermissionMatrix; } });
var cache_provider_1 = require("./core/cache-provider");
Object.defineProperty(exports, "CacheFactory", { enumerable: true, get: function () { return cache_provider_1.CacheFactory; } });
Object.defineProperty(exports, "MemoryCacheProvider", { enumerable: true, get: function () { return cache_provider_1.MemoryCacheProvider; } });
Object.defineProperty(exports, "RedisCacheProvider", { enumerable: true, get: function () { return cache_provider_1.RedisCacheProvider; } });
var express_middleware_1 = require("./middleware/express-middleware");
Object.defineProperty(exports, "ExpressMiddleware", { enumerable: true, get: function () { return express_middleware_1.ExpressMiddleware; } });
//# sourceMappingURL=index.js.map