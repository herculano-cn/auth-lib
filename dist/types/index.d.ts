export interface AuthConfig {
    provider: 'keycloak';
    keycloak: KeycloakConfig;
    cache?: CacheConfig;
    permissions: string | PermissionConfig;
    contextService?: string;
}
export interface KeycloakConfig {
    serverUrl: string;
    realm: string;
    clientId: string;
    clientSecret?: string;
    publicKey?: string;
    verifyTokenAudience?: boolean;
    verifyTokenIssuer?: boolean;
}
export interface CacheConfig {
    type: 'redis' | 'memory';
    url?: string;
    ttl?: number;
    options?: Record<string, any>;
}
export interface PermissionConfig {
    resources: Record<string, Record<string, string[]>>;
    contexts?: ContextConfig;
    roleComposition?: RoleCompositionRule[];
}
export interface ContextConfig {
    organization?: {
        resources: Record<string, Record<string, string[]>>;
    };
}
export interface RoleCompositionRule {
    globalRoles: string[];
    orgContext?: string;
    effectiveRole: string;
}
export interface User {
    id: string;
    email: string;
    username: string;
    roles: string[];
    attributes?: Record<string, any>;
    organizations?: Record<string, OrganizationContext>;
}
export interface EnrichedUser extends User {
    organizations: Record<string, OrganizationContext>;
    contextualRoles: Record<string, string[]>;
}
export interface OrganizationContext {
    id: string;
    name: string;
    roles: string[];
    permissions: string[];
    metadata?: Record<string, any>;
}
export interface TokenInfo {
    sub: string;
    email: string;
    preferred_username: string;
    realm_access?: {
        roles: string[];
    };
    resource_access?: Record<string, {
        roles: string[];
    }>;
    [key: string]: any;
}
export interface AuthContext {
    user: User;
    token: string;
    permissions: string[];
    context?: any;
}
import { Request, Response } from 'express';
export interface MiddlewareOptions {
    onUnauthorized?: (req: Request, res: Response) => void;
    onForbidden?: (req: Request, res: Response) => void;
    userProperty?: string;
    tokenExtractor?: (req: Request) => string | null;
}
export interface ContextService {
    enrichContext(user: User, context: any): Promise<EnrichedUser>;
    getOrganizationContext(userId: string, orgId: string): Promise<OrganizationContext | null>;
    getUserOrganizations(userId: string): Promise<OrganizationContext[]>;
}
export interface RequestWithUser extends Request {
    user?: User;
    authContext?: AuthContext;
}
//# sourceMappingURL=index.d.ts.map