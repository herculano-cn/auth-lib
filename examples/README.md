# Exemplo Básico - @ai-cockpit/auth-lib

Este exemplo demonstra como usar a biblioteca `@ai-cockpit/auth-lib` em uma aplicação Express.js.

## Pré-requisitos

1. **Keycloak rodando** na porta 8080
2. **Realm configurado** com nome `ai-cockpit`
3. **Client configurado** com nome `backend-client`

## Como Executar

### Opção 1: Script Automático
```bash
npm run example
```

### Opção 2: Manual
```bash
# 1. Compilar o exemplo
npx tsc examples/basic-usage.ts --outDir examples/dist --target ES2020 --module commonjs --esModuleInterop --skipLibCheck

# 2. Configurar variáveis de ambiente
export KEYCLOAK_URL="http://localhost:8080"
export KEYCLOAK_REALM="ai-cockpit"
export KEYCLOAK_CLIENT_ID="backend-client"

# 3. Executar
node examples/dist/basic-usage.js
```

## Rotas Disponíveis

### Públicas
- `GET /health` - Health check (sem autenticação)

### Protegidas
- `GET /api/profile` - Perfil do usuário (autenticação obrigatória)
- `GET /api/data` - Dados secretos (requer permissão `api:read`)
- `POST /api/admin` - Ação de admin (requer role `admin`)
- `PUT /api/project/:id` - Atualizar projeto (requer `project:write` OU `admin:write`)
- `DELETE /api/user/:id` - Deletar usuário (requer `user:read` E `user:delete`)
- `GET /api/secure` - Rota com middleware customizado

## Testando

### 1. Health Check
```bash
curl http://localhost:3000/health
```

### 2. Rota Protegida (sem token)
```bash
curl http://localhost:3000/api/profile
# Deve retornar 401 Unauthorized
```

### 3. Rota Protegida (com token)
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/profile
```

### 4. Teste de Permissões
```bash
# Testar permissão específica
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/data

# Testar role específica
curl -X POST -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/admin
```

## Configuração

O exemplo usa as seguintes configurações:

```typescript
const authConfig: AuthConfig = {
  provider: 'keycloak',
  keycloak: {
    serverUrl: 'http://localhost:8080',
    realm: 'ai-cockpit',
    clientId: 'backend-client'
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
```

## Estrutura do Exemplo

```
examples/
├── basic-usage.ts      # Exemplo principal
├── run-example.sh      # Script de execução
├── README.md          # Esta documentação
└── dist/              # Arquivos compilados (gerado automaticamente)
```

## Troubleshooting

### Erro de CORS
Se você receber erros de CORS, verifique se o Keycloak está configurado corretamente:
- Web Origins: `http://localhost:3000`
- Valid Redirect URIs: `http://localhost:3000/*`

### Erro de Token
Se o token não for aceito:
- Verifique se o realm está correto
- Verifique se o client está configurado como `bearer-only`
- Verifique se o client secret está correto (se necessário)

### Erro de Permissões
Se as permissões não funcionarem:
- Verifique se os roles estão configurados no Keycloak
- Verifique se o client tem os scopes necessários
- Verifique se o usuário tem os roles atribuídos
