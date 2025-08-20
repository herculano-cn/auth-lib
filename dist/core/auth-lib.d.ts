import { AuthConfig, User, EnrichedUser, MiddlewareOptions } from '../types';
export declare class AuthLib {
    private keycloakClient;
    private cache;
    private permissionMatrix;
    private contextService?;
    private config;
    constructor(config: AuthConfig);
    authenticate(token: string): Promise<User>;
    hasPermission(user: User, resource: string, action: string, context?: any): boolean;
    enrichUserContext(user: User, context: any): Promise<EnrichedUser>;
    hasContextService(): boolean;
    middleware(options?: MiddlewareOptions): {
        authenticate: () => (req: import("../types").RequestWithUser, res: import("express").Response, next: import("express").NextFunction) => Promise<void>;
        requireRole: (roles: string | string[]) => (req: import("../types").RequestWithUser, res: import("express").Response, next: import("express").NextFunction) => void;
        requirePermission: (resource: string, action: string) => (req: import("../types").RequestWithUser, res: import("express").Response, next: import("express").NextFunction) => void;
        requireAnyPermission: (permissions: Array<{
            resource: string;
            action: string;
        }>) => (req: import("../types").RequestWithUser, res: import("express").Response, next: import("express").NextFunction) => void;
        requireAllPermissions: (permissions: Array<{
            resource: string;
            action: string;
        }>) => (req: import("../types").RequestWithUser, res: import("express").Response, next: import("express").NextFunction) => void;
        enrichUser: () => (req: import("../types").RequestWithUser, res: import("express").Response, next: import("express").NextFunction) => Promise<void>;
    };
    getUserInfo(token: string): Promise<User>;
    refreshToken(refreshToken: string): Promise<{
        access_token: string;
        refresh_token: string;
    }>;
    clearUserCache(userId: string): Promise<void>;
    private mapToUser;
}
//# sourceMappingURL=auth-lib.d.ts.map