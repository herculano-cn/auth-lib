"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermissionMatrix = void 0;
const fs = __importStar(require("fs"));
const YAML = __importStar(require("yaml"));
class PermissionMatrix {
    constructor(config) {
        this.matrix = typeof config === 'string' ?
            YAML.parse(fs.readFileSync(config, 'utf8')) : config;
    }
    check(userRoles, resource, action) {
        const allowedRoles = this.matrix.resources[resource]?.[action] || [];
        return userRoles.some(role => allowedRoles.includes(role));
    }
    checkContextual(enrichedUser, resource, action, context) {
        // Verificar permissões globais primeiro
        const hasGlobalPermission = this.check(enrichedUser.roles, resource, action);
        if (hasGlobalPermission)
            return true;
        // Verificar permissões contextuais por organização
        if (context?.orgId && enrichedUser.organizations?.[context.orgId]) {
            const orgContext = enrichedUser.organizations[context.orgId];
            // Verificar permissões diretas da organização
            if (orgContext.permissions.includes(`${resource}:${action}`)) {
                return true;
            }
            // Verificar permissões baseadas em roles da organização
            const orgRoles = orgContext.roles;
            const contextualRoles = enrichedUser.contextualRoles[context.orgId] || [];
            const allOrgRoles = [...orgRoles, ...contextualRoles];
            if (this.matrix.contexts?.organization?.resources[resource]?.[action]) {
                const allowedOrgRoles = this.matrix.contexts.organization.resources[resource][action];
                if (allOrgRoles.some(role => allowedOrgRoles.includes(role))) {
                    return true;
                }
            }
        }
        return false;
    }
    applyRoleComposition(user, context) {
        if (!this.matrix.roleComposition) {
            return user.roles;
        }
        const effectiveRoles = [...user.roles];
        for (const rule of this.matrix.roleComposition) {
            const hasGlobalRole = rule.globalRoles.some(role => user.roles.includes(role));
            if (hasGlobalRole) {
                // Verificar se há contexto específico
                if (rule.orgContext && context?.orgType) {
                    if (rule.orgContext === context.orgType || rule.orgContext === 'any') {
                        effectiveRoles.push(rule.effectiveRole);
                    }
                }
                else if (!rule.orgContext) {
                    // Regra sem contexto específico
                    effectiveRoles.push(rule.effectiveRole);
                }
            }
        }
        return [...new Set(effectiveRoles)]; // Remove duplicatas
    }
    getResourcePermissions(resource) {
        return this.matrix.resources[resource] || {};
    }
    getAllResources() {
        return Object.keys(this.matrix.resources);
    }
    getContextualResources() {
        return Object.keys(this.matrix.contexts?.organization?.resources || {});
    }
    hasResource(resource) {
        return resource in this.matrix.resources;
    }
    hasContextualResource(resource) {
        return resource in (this.matrix.contexts?.organization?.resources || {});
    }
}
exports.PermissionMatrix = PermissionMatrix;
//# sourceMappingURL=permission-matrix.js.map