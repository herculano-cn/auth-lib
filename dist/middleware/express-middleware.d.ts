import { Response, NextFunction } from 'express';
import { AuthLib } from '../core/auth-lib';
import { MiddlewareOptions, RequestWithUser } from '../types';
export declare class ExpressMiddleware {
    private authLib;
    private options;
    constructor(authLib: AuthLib, options?: MiddlewareOptions);
    authenticate(): (req: RequestWithUser, res: Response, next: NextFunction) => Promise<void>;
    requireRole(roles: string | string[]): (req: RequestWithUser, res: Response, next: NextFunction) => void;
    requirePermission(resource: string, action: string): (req: RequestWithUser, res: Response, next: NextFunction) => void;
    requireAnyPermission(permissions: Array<{
        resource: string;
        action: string;
    }>): (req: RequestWithUser, res: Response, next: NextFunction) => void;
    requireAllPermissions(permissions: Array<{
        resource: string;
        action: string;
    }>): (req: RequestWithUser, res: Response, next: NextFunction) => void;
    enrichUser(): (req: RequestWithUser, res: Response, next: NextFunction) => Promise<void>;
    private extractToken;
    private extractContext;
}
//# sourceMappingURL=express-middleware.d.ts.map