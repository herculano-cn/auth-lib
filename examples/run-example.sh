#!/bin/bash

echo "🚀 Executando exemplo básico da biblioteca @ai-cockpit/auth-lib"
echo ""

# Verificar se o TypeScript está instalado
if ! command -v npx &> /dev/null; then
    echo "❌ npx não encontrado. Instale o Node.js primeiro."
    exit 1
fi

# Compilar o exemplo
echo "📦 Compilando exemplo..."
npx tsc examples/basic-usage.ts --outDir examples/dist --target ES2020 --module commonjs --esModuleInterop --skipLibCheck --moduleResolution node

if [ $? -ne 0 ]; then
    echo "❌ Erro na compilação"
    exit 1
fi

echo "✅ Exemplo compilado com sucesso!"
echo ""

# Configurar variáveis de ambiente para teste
export KEYCLOAK_URL="http://localhost:8080"
export KEYCLOAK_REALM="ai-cockpit"
export KEYCLOAK_CLIENT_ID="backend-client"
export KEYCLOAK_CLIENT_SECRET=""

echo "🔧 Configuração:"
echo "   KEYCLOAK_URL: $KEYCLOAK_URL"
echo "   KEYCLOAK_REALM: $KEYCLOAK_REALM"
echo "   KEYCLOAK_CLIENT_ID: $KEYCLOAK_CLIENT_ID"
echo ""

echo "🌐 Iniciando servidor de exemplo..."
echo "   Pressione Ctrl+C para parar"
echo ""

# Executar o exemplo
node examples/dist/basic-usage.js
