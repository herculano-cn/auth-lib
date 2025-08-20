"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.KeycloakClient = void 0;
const axios_1 = __importDefault(require("axios"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const jwks_client_1 = __importDefault(require("jwks-client"));
class KeycloakClient {
    constructor(config) {
        this.publicKey = null;
        this.config = config;
        this.httpClient = axios_1.default.create({
            baseURL: config.serverUrl,
            timeout: 10000,
        });
        this.jwksClient = (0, jwks_client_1.default)({
            jwksUri: `${config.serverUrl}/realms/${config.realm}/protocol/openid-connect/certs`,
            cache: true,
            cacheMaxEntries: 5,
            cacheMaxAge: 600000, // 10 minutes
        });
    }
    async verifyToken(token) {
        try {
            // Decodificar o token sem verificar para obter o kid
            const decoded = jsonwebtoken_1.default.decode(token, { complete: true });
            if (!decoded) {
                throw new Error('Token inválido');
            }
            // Obter a chave pública
            const key = await this.jwksClient.getSigningKey(decoded.header.kid);
            const publicKey = key.getPublicKey();
            // Verificar o token
            const verified = jsonwebtoken_1.default.verify(token, publicKey, {
                audience: this.config.verifyTokenAudience !== false ? this.config.clientId : undefined,
                issuer: this.config.verifyTokenIssuer !== false ?
                    `${this.config.serverUrl}/realms/${this.config.realm}` : undefined,
                algorithms: ['RS256'],
            });
            return verified;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
            throw new Error(`Falha na verificação do token: ${errorMessage}`);
        }
    }
    async getUserInfo(token) {
        try {
            const response = await this.httpClient.get('/realms/master/protocol/openid-connect/userinfo', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            return this.mapToUser(response.data);
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
            throw new Error(`Falha ao obter informações do usuário: ${errorMessage}`);
        }
    }
    async introspectToken(token) {
        try {
            const response = await this.httpClient.post('/realms/master/protocol/openid-connect/token/introspect', new URLSearchParams({
                token,
                client_id: this.config.clientId,
                client_secret: this.config.clientSecret || '',
            }), {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            return response.data;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
            throw new Error(`Falha na introspecção do token: ${errorMessage}`);
        }
    }
    mapToUser(tokenInfo) {
        const roles = [
            ...(tokenInfo.realm_access?.roles || []),
            ...(tokenInfo.resource_access?.[this.config.clientId]?.roles || []),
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
    async refreshToken(refreshToken) {
        try {
            const response = await this.httpClient.post('/realms/master/protocol/openid-connect/token', new URLSearchParams({
                grant_type: 'refresh_token',
                refresh_token: refreshToken,
                client_id: this.config.clientId,
                client_secret: this.config.clientSecret || '',
            }), {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            return response.data;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
            throw new Error(`Falha ao renovar o token: ${errorMessage}`);
        }
    }
}
exports.KeycloakClient = KeycloakClient;
//# sourceMappingURL=keycloak-client.js.map