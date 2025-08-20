import { KeycloakConfig, TokenInfo, User } from '../types';
export declare class KeycloakClient {
    private config;
    private httpClient;
    private jwksClient;
    private publicKey;
    constructor(config: KeycloakConfig);
    verifyToken(token: string): Promise<TokenInfo>;
    getUserInfo(token: string): Promise<User>;
    introspectToken(token: string): Promise<any>;
    private mapToUser;
    refreshToken(refreshToken: string): Promise<{
        access_token: string;
        refresh_token: string;
    }>;
}
//# sourceMappingURL=keycloak-client.d.ts.map