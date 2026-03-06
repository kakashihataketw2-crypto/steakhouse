# Sistema de Lanchonete

Um sistema completo e moderno para gerenciar pedidos, funcionários e operações de uma lanchonete. Desenvolvido com HTML5, CSS3, JavaScript vanilla e Node.js/Express.

## 🎯 Funcionalidades

### Para Clientes
- **Cardápio Interativo**: Visualize todos os produtos com ícones, descrições e preços
- **Carrinho de Compras**: Adicione itens, ajuste quantidades e veja o total em tempo real
- **Checkout Simples**: Insira seus dados (nome, telefone, email) para finalizar o pedido
- **Histórico de Pedidos**: Acompanhe seus pedidos anteriores

### Para Funcionários
- **Dashboard de Pedidos**: Veja todos os pedidos em tempo real com status de preparação
- **Atualização de Status**: Marque pedidos como "Preparando", "Pronto" e "Concluído"
- **Geração de Cupom Fiscal**: Gere cupom em JPEG para cada pedido finalizado
- **Bate-Ponto**: Registre entrada e saída com cálculo automático de horas trabalhadas
- **Histórico de Ponto**: Veja todos os registros do dia com duração das jornadas

### Para Gerentes
- **Relatórios**: Visualize vendas, receita total, ticket médio e status de pedidos
- **Gestão de Bate-Ponto**: Acompanhe horas de todos os funcionários
- **Gerenciamento de Produtos**: Adicione, edite e delete produtos do cardápio

### Para Dono
- **Dashboard Executivo**: Visualize KPIs principais (pedidos, receita, funcionários, produtos)
- **Gestão de Funcionários**: Adicione, edite e demita funcionários
- **Atribuição de Cargos**: Defina roles (funcionário, gerente) para cada pessoa
- **Relatórios Completos**: Análise de vendas, desempenho de funcionários e horas trabalhadas
- **Gestão de Produtos**: Controle completo do cardápio
- **Configurações**: Personalize dados da lanchonete

## 📋 Usuários de Demonstração

| Role | Email | Senha |
|------|-------|-------|
| Dono | owner@lanchonete.com | owner123 |
| Gerente | carlos@lanchonete.com | carlos123 |
| Funcionário | maria@lanchonete.com | maria123 |

## 🚀 Instalação

### Pré-requisitos
- Node.js 14+ instalado
- npm ou yarn

### Passos

1. **Clone ou extraia o projeto**
```bash
cd lanchonete-system
```

2. **Instale as dependências**
```bash
npm install
```

3. **Inicie o servidor**
```bash
npm start
```

4. **Acesse no navegador**
```
http://localhost:3000
```

## 📁 Estrutura do Projeto

```
lanchonete-system/
├── index.html              # Página principal
├── server.js               # Servidor Express
├── package.json            # Dependências
├── css/
│   └── styles.css          # Estilos globais
├── js/
│   ├── app.js              # Aplicação principal
│   ├── auth.js             # Autenticação
│   ├── db.js               # Banco de dados local
│   ├── api.js              # Cliente API
│   └── utils.js            # Utilitários
├── data/
│   └── database.json       # Banco de dados JSON
└── README.md               # Este arquivo
```

## 🔧 Configuração

### Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
PORT=3000
JWT_SECRET=sua-chave-secreta-muito-segura
NODE_ENV=development
```

### Banco de Dados

O sistema usa um arquivo JSON (`data/database.json`) como banco de dados. Para usar um banco de dados real (MySQL, PostgreSQL), modifique o `server.js` para se conectar ao seu banco.

## 📱 Uso

### 1. Login
- Acesse a página inicial
- Use um dos usuários de demonstração
- Você será redirecionado para o dashboard apropriado

### 2. Cardápio (Clientes)
- Visualize todos os produtos
- Clique em "+" e "-" para ajustar quantidade
- Clique em "Adicionar ao Carrinho"
- Veja o carrinho atualizar em tempo real
- Clique em "Finalizar Pedido"
- Preencha seus dados e confirme

### 3. Pedidos (Funcionários)
- Veja todos os pedidos na tela
- Clique em "Preparando" quando começar
- Clique em "Pronto" quando terminar
- Clique em "Cupom" para gerar e baixar o cupom fiscal em JPEG

### 4. Bate-Ponto
- Clique em "Bater Ponto" para registrar entrada
- Clique novamente para registrar saída
- Veja o histórico de registros do dia
- Total de horas é calculado automaticamente

### 5. Gestão (Dono/Gerente)
- **Funcionários**: Adicione novos funcionários, edite dados ou demita
- **Produtos**: Gerencie o cardápio
- **Relatórios**: Veja análises de vendas e desempenho

## 🎨 Personalização

### Cores
Edite as variáveis CSS em `css/styles.css`:

```css
:root {
    --primary-color: #2ecc71;      /* Verde principal */
    --secondary-color: #1a1a1a;    /* Preto */
    --accent-color: #f39c12;       /* Laranja */
    --danger-color: #e74c3c;       /* Vermelho */
}
```

### Dados da Lanchonete
Edite `data/database.json`:

```json
"settings": {
    "businessName": "Sua Lanchonete",
    "businessPhone": "11999999999",
    "businessAddress": "Rua Principal, 123",
    "businessCity": "São Paulo",
    "businessState": "SP",
    "cnpj": "12.345.678/0001-90"
}
```

### Produtos Iniciais
Adicione produtos em `data/database.json` ou use a interface do dono.

## 🔐 Segurança

- Senhas são armazenadas em texto plano no JSON (para desenvolvimento)
- **Em produção**, use hash de senhas (bcrypt)
- Implemente HTTPS
- Use variáveis de ambiente para chaves secretas
- Valide e sanitize todas as entradas

## 📊 Cupom Fiscal

O sistema gera cupons em formato JPEG com:
- Logo da lanchonete
- Número do pedido
- Data e hora
- Dados do cliente
- Itens pedidos com quantidades e preços
- Total
- Mensagem de agradecimento

## 🐛 Troubleshooting

### Porta 3000 já está em uso
```bash
npm start -- --port 3001
```

### Banco de dados não carrega
- Verifique se `data/database.json` existe
- Verifique permissões de arquivo
- Verifique se o JSON é válido

### Cupom não baixa
- Verifique se o navegador permite downloads
- Verifique console do navegador para erros

## 🚀 Deploy

### Heroku
```bash
git init
git add .
git commit -m "Initial commit"
heroku create seu-app-name
git push heroku main
```

### Railway
1. Conecte seu repositório GitHub
2. Configure PORT como variável de ambiente
3. Deploy automático

### VPS/Servidor Próprio
```bash
# Instale Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone o projeto
git clone seu-repositorio
cd lanchonete-system

# Instale dependências
npm install

# Use PM2 para manter rodando
npm install -g pm2
pm2 start server.js --name "lanchonete"
pm2 startup
pm2 save
```

## 📞 Suporte

Para dúvidas ou problemas, verifique:
1. Console do navegador (F12)
2. Logs do servidor
3. Arquivo `database.json` está válido

## 📝 Licença

MIT

## 🎉 Próximas Melhorias

- [ ] Integração com gateway de pagamento (Stripe, PayPal)
- [ ] Notificações em tempo real (WebSocket)
- [ ] Aplicativo mobile (React Native)
- [ ] Integração com impressora térmica
- [ ] Sistema de delivery
- [ ] Avaliações de clientes
- [ ] Programa de fidelidade
- [ ] Integração com redes sociais

---

Desenvolvido com ❤️ para lanchonetes
