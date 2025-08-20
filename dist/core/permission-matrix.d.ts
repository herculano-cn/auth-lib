import { PermissionConfig, User, EnrichedUser } from '../types';
export declare class PermissionMatrix {
    private matrix;
    constructor(config: string | PermissionConfig);
    check(userRoles: string[], resource: string, action: string): boolean;
    checkContextual(enrichedUser: EnrichedUser, resource: string, action: string, context: any): boolean;
    applyRoleComposition(user: User, context?: any): string[];
    getResourcePermissions(resource: string): Record<string, string[]>;
    getAllResources(): string[];
    getContextualResources(): string[];
    hasResource(resource: string): boolean;
    hasContextualResource(resource: string): boolean;
}
//# sourceMappingURL=permission-matrix.d.ts.map