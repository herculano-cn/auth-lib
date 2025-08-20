"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.auth = exports.app = void 0;
const express_1 = __importDefault(require("express"));
const dist_1 = require("../dist");
// Configuração da autenticação
const authConfig = {
    provider: 'keycloak',
    keycloak: {
        serverUrl: process.env.KEYCLOAK_URL || 'https://auth.empresa.com',
        realm: process.env.KEYCLOAK_REALM || 'master',
        clientId: process.env.KEYCLOAK_CLIENT_ID || 'my-app',
        clientSecret: process.env.KEYCLOAK_CLIENT_SECRET
    },
    cache: {
        type: 'memory',
        ttl: 900000 // 15 minutos
    },
    permissions: {
        resources: {
            api: {
                read: ['user', 'admin', 'manager'],
                write: ['admin', 'manager'],
                delete: ['admin']
            },
            project: {
                read: ['admin', 'manager', 'developer', 'viewer'],
                write: ['admin', 'manager', 'developer'],
                delete: ['admin', 'manager']
            },
            user: {
                read: ['admin', 'manager'],
                write: ['admin'],
                delete: ['admin']
            }
        }
    }
};
// Inicializar biblioteca de autenticação
const auth = new dist_1.AuthLib(authConfig);
exports.auth = auth;
const app = (0, express_1.default)();
exports.app = app;
// Middleware global de autenticação
app.use(auth.middleware().authenticate());
// Rota pública (sem autenticação)
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
// Rota protegida - qualquer usuário autenticado
app.get('/api/profile', (req, res) => {
    res.json({
        user: req.user,
        message: 'Perfil do usuário'
    });
});
// Rota protegida - requer permissão específica
app.get('/api/data', auth.middleware().requirePermission('api', 'read'), (req, res) => {
    res.json({
        data: 'dados secretos',
        user: req.user?.email,
        timestamp: new Date().toISOString()
    });
});
// Rota protegida - apenas admin
app.post('/api/admin', auth.middleware().requireRole('admin'), (req, res) => {
    res.json({
        message: 'Ação de admin executada',
        user: req.user?.email
    });
});
// Rota com múltiplas permissões (qualquer uma)
app.put('/api/project/:id', auth.middleware().requireAnyPermission([
    { resource: 'project', action: 'write' },
    { resource: 'admin', action: 'write' }
]), (req, res) => {
    res.json({
        message: 'Projeto atualizado',
        projectId: req.params.id,
        user: req.user?.email
    });
});
// Rota com todas as permissões necessárias
app.delete('/api/user/:id', auth.middleware().requireAllPermissions([
    { resource: 'user', action: 'read' },
    { resource: 'user', action: 'delete' }
]), (req, res) => {
    res.json({
        message: 'Usuário deletado',
        userId: req.params.id,
        deletedBy: req.user?.email
    });
});
// Middleware customizado para tratamento de erros
const customAuth = auth.middleware({
    onUnauthorized: (req, res) => {
        res.status(401).json({
            error: 'Token inválido ou ausente',
            code: 'UNAUTHORIZED'
        });
    },
    onForbidden: (req, res) => {
        res.status(403).json({
            error: 'Permissão negada',
            code: 'FORBIDDEN',
            user: req.user?.email
        });
    }
});
// Rota com middleware customizado
app.get('/api/secure', customAuth.requirePermission('api', 'read'), (req, res) => {
    res.json({
        message: 'Acesso seguro concedido',
        user: req.user?.email
    });
});
// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
    console.log(`Perfil: http://localhost:${PORT}/api/profile`);
    console.log(`Dados: http://localhost:${PORT}/api/data`);
});
