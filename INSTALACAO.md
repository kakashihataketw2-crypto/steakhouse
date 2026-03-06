# Guia de Instalação Rápida - Sistema de Lanchonete

## 📋 Pré-requisitos

- **Node.js** 14+ (download em https://nodejs.org)
- **npm** ou **yarn** (vem com Node.js)
- Um editor de texto (VS Code recomendado)
- Um navegador moderno (Chrome, Firefox, Safari, Edge)

## 🚀 Instalação em 5 Passos

### 1. Extrair os Arquivos
```bash
# Descompacte o arquivo ZIP
unzip lanchonete-system-completo.zip
cd lanchonete-system
```

### 2. Instalar Dependências
```bash
npm install
```

### 3. Configurar Ambiente (Opcional)
```bash
# Copie o arquivo de exemplo
cp .env.example .env

# Edite o arquivo .env se necessário
```

### 4. Iniciar o Servidor
```bash
npm start
```

Você verá uma mensagem como:
```
Servidor rodando em http://localhost:3000
```

### 5. Acessar no Navegador
Abra seu navegador e acesse:
```
http://localhost:3000
```

## 🔐 Fazer Login

Use um dos usuários de demonstração:

| Tipo | Email | Senha |
|------|-------|-------|
| **Dono** | owner@lanchonete.com | owner123 |
| **Gerente** | carlos@lanchonete.com | carlos123 |
| **Funcionário** | maria@lanchonete.com | maria123 |

## 📁 Estrutura de Arquivos

```
lanchonete-system/
├── index.html              ← Página principal (abra no navegador)
├── server.js               ← Servidor backend
├── package.json            ← Dependências do projeto
├── README.md               ← Documentação completa
├── css/
│   └── styles.css          ← Estilos da aplicação
├── js/
│   ├── app.js              ← Lógica principal
│   ├── auth.js             ← Autenticação
│   ├── db.js               ← Banco de dados
│   ├── api.js              ← Cliente API
│   └── utils.js            ← Funções auxiliares
└── data/
    └── database.json       ← Dados (usuários, produtos, pedidos)
```

## 🎯 Funcionalidades Principais

### Para Clientes
- ✅ Visualizar cardápio
- ✅ Adicionar itens ao carrinho
- ✅ Fazer pedidos com dados pessoais
- ✅ Ver histórico de pedidos

### Para Funcionários
- ✅ Ver pedidos em tempo real
- ✅ Atualizar status de pedidos
- ✅ Gerar cupom fiscal em JPEG
- ✅ Registrar bate-ponto (entrada/saída)
- ✅ Ver horas trabalhadas

### Para Gerentes
- ✅ Acessar todas as funções de funcionário
- ✅ Ver relatórios de vendas
- ✅ Gerenciar produtos
- ✅ Acompanhar bate-ponto de todos

### Para Dono
- ✅ Dashboard com KPIs
- ✅ Adicionar/remover funcionários
- ✅ Atribuir cargos (funcionário, gerente)
- ✅ Demitir funcionários
- ✅ Gerenciar cardápio
- ✅ Ver relatórios completos

## 🔧 Troubleshooting

### Porta 3000 já está em uso?
```bash
# Use outra porta
PORT=3001 npm start
```

### Erro: "Cannot find module"?
```bash
# Reinstale as dependências
rm -rf node_modules
npm install
npm start
```

### Banco de dados não carrega?
- Verifique se `data/database.json` existe
- Verifique se o JSON é válido (use um validador online)
- Tente deletar e recriar o arquivo

### Cupom não baixa?
- Verifique se o navegador permite downloads
- Abra o console (F12) e procure por erros
- Tente em outro navegador

## 📱 Testando as Funcionalidades

### 1. Teste o Cardápio
1. Acesse como cliente
2. Clique em "Cardápio"
3. Adicione itens ao carrinho
4. Finalize o pedido

### 2. Teste o Dashboard de Funcionário
1. Faça login como maria@lanchonete.com
2. Vá para "Pedidos"
3. Clique em "Preparando" e depois "Pronto"
4. Clique em "Cupom" para baixar o JPEG

### 3. Teste o Bate-Ponto
1. Faça login como funcionário
2. Vá para "Bate-Ponto"
3. Clique em "Bater Ponto" (entrada)
4. Clique novamente (saída)
5. Veja as horas calculadas

### 4. Teste a Gestão (Dono)
1. Faça login como owner@lanchonete.com
2. Vá para "Funcionários"
3. Clique em "+ Novo Funcionário"
4. Preencha os dados
5. Clique em "Adicionar"

## 🌐 Deploy

### Heroku
```bash
git init
git add .
git commit -m "Initial commit"
heroku create seu-app-name
git push heroku main
```

### Railway
1. Acesse https://railway.app
2. Conecte seu repositório GitHub
3. Deploy automático

### Seu Próprio Servidor
```bash
# SSH no servidor
ssh user@seu-servidor.com

# Clone o projeto
git clone seu-repositorio
cd lanchonete-system

# Instale Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instale dependências
npm install

# Use PM2 para manter rodando
npm install -g pm2
pm2 start server.js --name "lanchonete"
pm2 startup
pm2 save
```

## 💾 Backup de Dados

Os dados são armazenados em `data/database.json`. Para fazer backup:

```bash
# Copie o arquivo
cp data/database.json data/database.backup.json

# Ou comprima
tar -czf backup-$(date +%Y%m%d).tar.gz data/
```

## 🔐 Segurança

**⚠️ IMPORTANTE**: Este é um sistema de demonstração. Para produção:

1. **Hash de Senhas**: Use bcrypt em vez de texto plano
2. **HTTPS**: Sempre use HTTPS em produção
3. **Variáveis de Ambiente**: Nunca commite `.env` com valores reais
4. **Validação**: Valide todas as entradas
5. **Banco de Dados**: Use MySQL, PostgreSQL em vez de JSON

## 📞 Suporte

Se tiver problemas:

1. Verifique o console do navegador (F12)
2. Verifique os logs do servidor
3. Leia o README.md completo
4. Valide o arquivo `database.json`

## 🎉 Próximas Etapas

Depois de testar:

1. Customize as cores em `css/styles.css`
2. Adicione seus produtos em `data/database.json`
3. Configure os dados da lanchonete
4. Faça deploy em um servidor
5. Integre com gateway de pagamento

---

**Desenvolvido com ❤️ para lanchonetes**

Versão: 1.0.0  
Última atualização: Março 2024
