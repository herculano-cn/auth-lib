# @ai-cockpit/auth-lib

Biblioteca de autenticação e autorização para Keycloak com suporte a permissões contextuais.

## Instalação

```bash
npm install @ai-cockpit/auth-lib
```

## Configuração

### Configuração Básica

```typescript
// auth.config.ts
import { AuthConfig } from '@ai-cockpit/auth-lib';

const authConfig: AuthConfig = {
  provider: 'keycloak',
  keycloak: {
    serverUrl: 'https://auth.empresa.com',
    realm: 'master',
    clientId: 'my-app',
    clientSecret: process.env.CLIENT_SECRET
  },
  permissions: {
    resources: {
      api: {
        read: ['user', 'admin'],
        write: ['admin']
      }
    }
  }
};

export default authConfig;
```

### Configuração com Cache Redis

```typescript
const authConfig: AuthConfig = {
  provider: 'keycloak',
  keycloak: {
    serverUrl: 'https://auth.empresa.com',
    realm: 'master',
    clientId: 'my-app',
    clientSecret: process.env.CLIENT_SECRET
  },
  cache: {
    type: 'redis',
    url: process.env.REDIS_URL,
    ttl: 900 // 15 minutos
  },
  permissions: './permissions.yaml'
};
```

## Uso Básico

### Express.js

```typescript
import express from 'express';
import { AuthLib } from '@ai-cockpit/auth-lib';
import authConfig from './auth.config';

const auth = new AuthLib(authConfig);
const app = express();

// Middleware global de autenticação
app.use(auth.middleware.authenticate());

// Rotas protegidas
app.get('/api/data', 
  auth.middleware.requirePermission('api', 'read'),
  (req, res) => {
    res.json({ data: 'dados secretos', user: req.user.email });
  }
);

// Apenas admin
app.post('/api/admin', 
  auth.middleware.requireRole('admin'),
  (req, res) => {
    res.json({ message: 'ação de admin completada' });
  }
);

// Múltiplas permissões
app.put('/api/project/:id',
  auth.middleware.requireAnyPermission([
    { resource: 'project', action: 'write' },
    { resource: 'admin', action: 'write' }
  ]),
  (req, res) => {
    res.json({ message: 'projeto atualizado' });
  }
);
```

### Uso Programático

```typescript
import { AuthLib } from '@ai-cockpit/auth-lib';

const auth = new AuthLib(authConfig);

// Autenticar usuário
const user = await auth.authenticate(token);

// Verificar permissão
const hasPermission = auth.hasPermission(user, 'api', 'read');

// Verificar permissão contextual
const hasContextualPermission = auth.hasPermission(user, 'project', 'write', {
  orgId: 'org-123',
  orgType: 'tech'
});
```

## Permissões Contextuais

A biblioteca suporta permissões baseadas em contexto organizacional:

```yaml
# permissions.yaml
resources:
  project:
    read: [admin, manager, developer]
    write: [admin, manager]

contexts:
  organization:
    resources:
      project:
        read: [org-admin, org-manager, org-developer]
        write: [org-admin, org-manager]

role_composition:
  - global_roles: [admin]
    org_context: any
    effective_role: org-admin
```

### Serviço de Contexto

```typescript
import { ContextService, User, EnrichedUser, OrganizationContext } from '@ai-cockpit/auth-lib';

class MyContextService implements ContextService {
  async enrichContext(user: User, context: any): Promise<EnrichedUser> {
    const orgContext = await this.getOrganizationContext(user.id, context.orgId);
    
    return {
      ...user,
      organizations: {
        [context.orgId]: orgContext
      },
      contextualRoles: {
        [context.orgId]: orgContext.roles
      }
    };
  }

  async getOrganizationContext(userId: string, orgId: string): Promise<OrganizationContext | null> {
    // Implementar lógica para buscar contexto da organização
    return {
      id: orgId,
      name: 'Minha Organização',
      roles: ['org-developer'],
      permissions: ['project:read', 'project:write']
    };
  }

  async getUserOrganizations(userId: string): Promise<OrganizationContext[]> {
    // Implementar lógica para buscar organizações do usuário
    return [];
  }
}
```

## Middleware Avançado

### Middleware Customizado

```typescript
const auth = new AuthLib(authConfig);

const customMiddleware = auth.middleware({
  onUnauthorized: (req, res) => {
    res.status(401).json({ error: 'Token inválido' });
  },
  onForbidden: (req, res) => {
    res.status(403).json({ error: 'Permissão negada' });
  },
  tokenExtractor: (req) => {
    // Extração customizada de token
    return req.headers['x-custom-token'] || null;
  }
});

app.use(customMiddleware.authenticate());
```

### Enriquecimento de Usuário

```typescript
app.use(auth.middleware.enrichUser());
```

## Cache

A biblioteca suporta dois tipos de cache:

### Cache em Memória (Padrão)

```typescript
const authConfig: AuthConfig = {
  // ... outras configs
  cache: {
    type: 'memory',
    ttl: 900000 // 15 minutos em ms
  }
};
```

### Cache Redis

```typescript
const authConfig: AuthConfig = {
  // ... outras configs
  cache: {
    type: 'redis',
    url: 'redis://localhost:6379',
    ttl: 900 // 15 minutos em segundos
  }
};
```

## Utilitários

```typescript
// Limpar cache de usuário
await auth.clearUserCache(userId);

// Renovar token
const newTokens = await auth.refreshToken(refreshToken);

// Obter informações do usuário
const userInfo = await auth.getUserInfo(token);
```

## Tipos TypeScript

```typescript
import type {
  AuthConfig,
  User,
  EnrichedUser,
  OrganizationContext,
  MiddlewareOptions
} from '@ai-cockpit/auth-lib';
```

## Desenvolvimento

```bash
# Instalar dependências
npm install

# Compilar
npm run build

# Desenvolvimento com watch
npm run dev

# Testes
npm test

# Lint
npm run lint
```

## Licença

MIT
