/**
 * Aplicação Principal - Steak House
 * Layout com dois painéis: Cardápio e Pedidos Ativos
 * Inclui: Login, Cupom Fiscal, Bate-Ponto, Gestão de Funcionários
 * + Aba pública para clientes sem login
 */

class App {
    constructor() {
        this.currentPage = null;
        this.appContainer = document.getElementById('app');
        this.currentEmployee = null;
        this.currentUser = null;
        this.currentTab = 'client'; // 'client' ou 'employee'
        this.init();
    }

    /**
     * Inicializa a aplicação
     */
    async init() {
        // Carrega dados do banco de dados
        await db.loadData();

        // Verifica se há usuário logado
        const loggedInUser = auth.getCurrentUser();
        if (loggedInUser) {
            this.currentUser = loggedInUser;
            if (loggedInUser.role === 'owner') {
                this.renderOwnerPanel();
            } else {
                this.currentEmployee = loggedInUser;
                this.currentTab = 'employee';
                this.renderMainPage();
            }
        } else {
            // Mostra página com abas: Cliente (público) e Funcionário (login)
            this.renderTabsPage();
        }

        // Configura listeners
        this.setupEventListeners();

        // Atualiza pedidos a cada 2 segundos
        setInterval(async () => {
            if (this.currentEmployee && this.currentPage === 'main') {
                await this.updatePedidosAtivos();
            }
        }, 2000);
    }

    /**
     * Renderiza página com abas (Cliente e Funcionário)
     */
    renderTabsPage() {
        this.appContainer.innerHTML = `
            <div style="min-height: 100vh; background-color: var(--secondary-color);">
                <header style="background-color: var(--secondary-color); border-bottom: 1px solid var(--border-color); padding: 15px 20px;">
                    <div style="max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center;">
                        <div class="logo">
                            <span style="font-size: 24px;">🥩</span>
                            <span>STEAK HOUSE</span>
                        </div>
                        <div style="display: flex; gap: 10px;">
                            <button class="btn-tab active" data-tab="client" onclick="app.switchTab('client')">🛒 Cliente</button>
                            <button class="btn-tab" data-tab="employee" onclick="app.switchTab('employee')">👤 Funcionário</button>
                        </div>
                    </div>
                </header>

                <div id="tabContent"></div>
            </div>
        `;

        // Renderiza aba de cliente por padrão
        this.renderClientTab();
    }

    /**
     * Muda de aba
     */
    switchTab(tab) {
        this.currentTab = tab;

        // Atualiza botões
        document.querySelectorAll('.btn-tab').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

        // Renderiza conteúdo
        if (tab === 'client') {
            this.renderClientTab();
        } else {
            this.renderEmployeeLoginTab();
        }
    }

    /**
     * Renderiza aba de cliente (público)
     */
    renderClientTab() {
        const container = document.getElementById('tabContent');
        const products = db.getProducts();

        let cartHtml = '';
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        let total = 0;

        if (cart.length > 0) {
            cart.forEach((item, index) => {
                const subtotal = item.price * item.quantity;
                total += subtotal;
                cartHtml += `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; background-color: var(--light-bg); margin-bottom: 8px; border-radius: 4px;">
                        <div>
                            <div style="font-weight: 600;">${item.name}</div>
                            <div style="font-size: 12px; color: #999;">$ ${item.price} x ${item.quantity}</div>
                        </div>
                        <div style="display: flex; gap: 10px; align-items: center;">
                            <span style="color: var(--primary-color); font-weight: bold;">$ ${subtotal}</span>
                            <button onclick="app.removeFromCart(${index})" style="background-color: var(--danger-color); color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 11px;">Remover</button>
                        </div>
                    </div>
                `;
            });
        }

        container.innerHTML = `
            <div style="max-width: 1200px; margin: 0 auto; padding: 20px; display: grid; grid-template-columns: 1fr 300px; gap: 20px;">
                <div>
                    <h1 style="color: var(--text-color); margin-bottom: 20px;">🍔 Cardápio</h1>
                    <div class="produtos-grid">
                        ${products.map(product => `
                            <div class="product-card">
                                <div class="product-icon">${product.icon}</div>
                                <div class="product-name">${product.name}</div>
                                <div style="font-size: 12px; color: #999; margin-bottom: 8px;">${product.description}</div>
                                <div class="product-price">$ ${Math.floor(product.price)}</div>
                                <div class="product-quantity">
                                    <button onclick="app.decreaseClientQty('${product.id}')">−</button>
                                    <input type="number" id="qty-${product.id}" value="0" min="0" readonly>
                                    <button onclick="app.increaseClientQty('${product.id}')">+</button>
                                </div>
                                <button class="btn-comprar" onclick="app.addClientToCart('${product.id}')">COMPRAR</button>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="pedidos-container" style="height: fit-content;">
                    <div class="pedidos-header">🛒 Meu Carrinho</div>
                    <div style="flex: 1; max-height: 400px; overflow-y: auto; margin-bottom: 15px;">
                        ${cartHtml || '<div style="text-align: center; color: #999; padding: 20px;">Carrinho vazio</div>'}
                    </div>
                    ${cart.length > 0 ? `
                        <div style="background-color: var(--secondary-color); padding: 15px; border-radius: 8px; margin-bottom: 15px; border-top: 2px solid var(--primary-color);">
                            <div style="display: flex; justify-content: space-between; font-weight: bold; color: var(--primary-color);">
                                <span>TOTAL:</span>
                                <span>$ ${total}</span>
                            </div>
                        </div>
                        <button class="btn-gerir" onclick="app.showClientCheckoutModal()">✅ Finalizar Pedido</button>
                        <button class="btn-gerir" style="background-color: #666; margin-top: 10px;" onclick="app.clearCart()">🗑️ Limpar Carrinho</button>
                    ` : ''}
                </div>
            </div>
        `;
    }

    /**
     * Renderiza aba de login de funcionário
     */
    renderEmployeeLoginTab() {
        const container = document.getElementById('tabContent');

        container.innerHTML = `
            <div style="display: flex; justify-content: center; align-items: center; min-height: calc(100vh - 70px);">
                <div class="modal-content" style="width: 400px;">
                    <div class="modal-header">
                        <h2>👤 Login do Funcionário</h2>
                    </div>
                    
                    <form id="loginForm">
                        <div class="form-group">
                            <label for="email">Email</label>
                            <input type="email" id="email" placeholder="maria@steakhouse.com" required>
                        </div>
                        
                        <div class="form-group">
                            <label for="password">Senha</label>
                            <input type="password" id="password" placeholder="Sua senha" required>
                        </div>
                        
                        <button type="submit" class="btn-comprar btn-block">Entrar</button>
                    </form>


                </div>
            </div>
        `;

        document.getElementById('loginForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                // Carrega dados locais
                await db.loadData();
                const user = db.data.users.find(u => u.email === email && u.password === password);
                
                if (!user) {
                    Utils.showNotification('Credenciais inválidas', 'error');
                    return;
                }

                if (!user.active) {
                    Utils.showNotification('Usuário inativo', 'error');
                    return;
                }

                // Salva usuário no localStorage
                localStorage.setItem('currentUser', JSON.stringify(user));
                this.currentUser = user;

                if (user.role === 'owner') {
                    this.renderOwnerPanel();
                } else {
                    this.currentEmployee = user;
                    this.currentTab = 'employee';
                    this.renderMainPage();
                }
            } catch (error) {
                console.error('Erro ao fazer login:', error);
                Utils.showNotification('Erro ao fazer login', 'error');
            }
        });
    }

    /**
     * Aumenta quantidade no cliente
     */
    increaseClientQty(productId) {
        const input = document.getElementById(`qty-${productId}`);
        input.value = parseInt(input.value) + 1;
    }

    /**
     * Diminui quantidade no cliente
     */
    decreaseClientQty(productId) {
        const input = document.getElementById(`qty-${productId}`);
        if (parseInt(input.value) > 0) {
            input.value = parseInt(input.value) - 1;
        }
    }

    /**
     * Adiciona item ao carrinho (cliente)
     */
    addClientToCart(productId) {
        const product = db.getProductById(productId);
        const input = document.getElementById(`qty-${productId}`);
        const quantity = parseInt(input.value);

        if (quantity === 0) {
            Utils.showNotification('Selecione uma quantidade', 'error');
            return;
        }

        let cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existingItem = cart.find(item => item.productId === productId);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({
                productId,
                name: product.name,
                price: product.price,
                quantity
            });
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        input.value = 0;
        Utils.showNotification(`${product.name} adicionado ao carrinho`, 'success');
        this.renderClientTab();
    }

    /**
     * Remove item do carrinho
     */
    removeFromCart(index) {
        let cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const item = cart[index];
        cart.splice(index, 1);
        localStorage.setItem('cart', JSON.stringify(cart));
        Utils.showNotification(`${item.name} removido do carrinho`, 'success');
        this.renderClientTab();
    }

    /**
     * Limpa carrinho
     */
    clearCart() {
        if (confirm('Tem certeza que deseja limpar o carrinho?')) {
            localStorage.removeItem('cart');
            Utils.showNotification('Carrinho limpo', 'success');
            this.renderClientTab();
        }
    }

    /**
     * Mostra modal de checkout para cliente
     */
    showClientCheckoutModal() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');

        if (cart.length === 0) {
            Utils.showNotification('Carrinho vazio', 'error');
            return;
        }

        const modal = document.createElement('div');
        modal.className = 'modal active';

        let cartHtml = '';
        let total = 0;
        cart.forEach((item, index) => {
            const subtotal = item.price * item.quantity;
            total += subtotal;
            cartHtml += `
                <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--border-color);">
                    <span>${item.name} x${item.quantity}</span>
                    <span>$ ${subtotal}</span>
                </div>
            `;
        });

        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>🛒 Finalizar Pedido</h2>
                    <button class="close-btn" onclick="this.closest('.modal').remove()">×</button>
                </div>
                
                <form id="clientCheckoutForm">
                    <h3 style="color: var(--primary-color); margin-bottom: 15px;">Seus Dados</h3>
                    
                    <div class="form-group">
                        <label for="customerName">Nome *</label>
                        <input type="text" id="customerName" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="customerId">ID/CPF</label>
                        <input type="text" id="customerId">
                    </div>
                    
                    <div class="form-group">
                        <label for="customerPhone">Telefone *</label>
                        <input type="tel" id="customerPhone" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="customerEmail">Email</label>
                        <input type="email" id="customerEmail">
                    </div>

                    <h3 style="color: var(--primary-color); margin-top: 20px; margin-bottom: 15px;">Itens do Pedido</h3>
                    <div style="background-color: var(--secondary-color); padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                        ${cartHtml}
                        <div style="display: flex; justify-content: space-between; padding: 12px 0; border-top: 2px solid var(--primary-color); margin-top: 10px; font-weight: bold; color: var(--primary-color);">
                            <span>TOTAL:</span>
                            <span>$ ${total}</span>
                        </div>
                    </div>
                    
                    <button type="submit" class="btn-comprar btn-block">✅ Confirmar Pedido</button>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('clientCheckoutForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitClientOrder(modal, total);
        });
    }

    /**
     * Submete pedido do cliente
     */
    async submitClientOrder(modal, total) {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const customerName = document.getElementById('customerName').value;
        const customerId = document.getElementById('customerId').value;
        const customerPhone = document.getElementById('customerPhone').value;
        const customerEmail = document.getElementById('customerEmail').value;

        const order = db.createOrder({
            customerId: customerId || Utils.generateId(),
            customerName,
            customerPhone,
            customerEmail,
            items: cart,
            total,
            employeeId: 'cliente-' + Utils.generateId(),
            notes: ''
        });

        // Tenta salvar no servidor (quando estiver online)
        try {
            await fetch('/api/orders/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(order)
            }).catch(() => {
                // Se falhar, salva localmente
                db.saveData();
            });
        } catch (error) {
            // Fallback: salva localmente
            db.saveData();
        }

        localStorage.removeItem('cart');
        modal.remove();

        Utils.showNotification('✅ Pedido criado com sucesso! Número: #' + order.id.slice(-6), 'success');
        this.renderClientTab();
    }

    /**
     * Configura event listeners globais
     */
    setupEventListeners() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('[data-action="logout"]')) {
                this.logout();
            }
            if (e.target.closest('[data-action="timeclock"]')) {
                this.showTimeclockModal();
            }
        });
    }

    /**
     * Renderiza página principal com layout de dois painéis
     */
    renderMainPage() {
        if (!this.currentEmployee) {
            this.renderTabsPage();
            return;
        }
        this.currentPage = 'main';
        this.appContainer.innerHTML = `
            <header>
                <div class="header-left">
                    <div class="logo">
                        <span>🥩</span>
                        <span>STEAK HOUSE PRODUTOS ALIMENTÍCIOS</span>
                    </div>
                    <div class="header-info" id="headerInfo">
                        <div>
                            <label>Cdano</label>
                            <value id="cdano">${this.currentEmployee.id.slice(-6)}</value>
                        </div>
                        <div>
                            <label>Helipa</label>
                            <value id="helipa">${this.currentEmployee.name}</value>
                        </div>
                    </div>
                </div>
                <div class="header-actions">
                    <button class="btn-action btn-entrar" data-action="timeclock">⏰ Bate-Ponto</button>
                    <button class="btn-action btn-historico">📋 Histórico</button>
                    <button class="btn-action btn-sair" data-action="logout">SAR</button>
                </div>
            </header>

            <main>
                <div class="cardapio-container">
                    <div class="cardapio-header">
                        🍔 STEAK HOUSE PRODUTOS ALIMENTÍCIOS
                    </div>
                    <div class="cardapio-content" id="cardapioContent">
                        <!-- Produtos serão inseridos aqui -->
                    </div>
                </div>

                <div class="pedidos-container">
                    <div class="pedidos-header">
                        📋 PEDIDOS ATIVOS
                    </div>
                    <div class="pedidos-list" id="pedidosList">
                        <!-- Pedidos serão inseridos aqui -->
                    </div>
                    <button class="btn-gerir" onclick="app.showCheckoutModal()">➕ Novo Pedido</button>
                </div>
            </main>
        `;

        // Renderiza produtos
        this.renderProdutos();

        // Renderiza pedidos ativos
        this.renderPedidosAtivos();
    }

    /**
     * Renderiza produtos no cardápio
     */
    renderProdutos() {
        const products = db.getProducts();
        const container = document.getElementById('cardapioContent');

        let html = '<div class="produtos-grid">';

        products.forEach(product => {
            html += `
                <div class="product-card">
                    <div class="product-icon">${product.icon}</div>
                    <div class="product-name">${product.name}</div>
                    <div class="product-price">$ ${Math.floor(product.price)}</div>
                    <div class="product-quantity">
                        <button onclick="app.decreaseQty('${product.id}')">−</button>
                        <input type="number" id="qty-${product.id}" value="0" min="0" readonly>
                        <button onclick="app.increaseQty('${product.id}')">+</button>
                    </div>
                    <button class="btn-comprar" onclick="app.addToCart('${product.id}')">COMPRAR</button>
                </div>
            `;
        });

        html += '</div>';
        container.innerHTML = html;
    }

    /**
     * Aumenta quantidade
     */
    increaseQty(productId) {
        const input = document.getElementById(`qty-${productId}`);
        input.value = parseInt(input.value) + 1;
    }

    /**
     * Diminui quantidade
     */
    decreaseQty(productId) {
        const input = document.getElementById(`qty-${productId}`);
        if (parseInt(input.value) > 0) {
            input.value = parseInt(input.value) - 1;
        }
    }

    /**
     * Adiciona item ao carrinho
     */
    addToCart(productId) {
        const product = db.getProductById(productId);
        const input = document.getElementById(`qty-${productId}`);
        const quantity = parseInt(input.value);

        if (quantity === 0) {
            Utils.showNotification('Selecione uma quantidade', 'error');
            return;
        }

        let cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existingItem = cart.find(item => item.productId === productId);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({
                productId,
                name: product.name,
                price: product.price,
                quantity
            });
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        input.value = 0;
        Utils.showNotification(`${product.name} adicionado ao carrinho`, 'success');
    }

    /**
     * Mostra modal de checkout com dados do cliente
     */
    showCheckoutModal() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');

        if (cart.length === 0) {
            Utils.showNotification('Carrinho vazio', 'error');
            return;
        }

        const modal = document.createElement('div');
        modal.className = 'modal active';

        let cartHtml = '';
        let total = 0;
        cart.forEach((item, index) => {
            const subtotal = item.price * item.quantity;
            total += subtotal;
            cartHtml += `
                <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--border-color);">
                    <span>${item.name} x${item.quantity}</span>
                    <span>$ ${subtotal}</span>
                </div>
            `;
        });

        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>🥩 Novo Pedido</h2>
                    <button class="close-btn" onclick="this.closest('.modal').remove()">×</button>
                </div>
                
                <form id="checkoutForm">
                    <h3 style="color: var(--primary-color); margin-bottom: 15px;">Dados do Cliente</h3>
                    
                    <div class="form-group">
                        <label for="customerName">Nome *</label>
                        <input type="text" id="customerName" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="customerId">ID/CPF</label>
                        <input type="text" id="customerId">
                    </div>
                    
                    <div class="form-group">
                        <label for="customerPhone">Telefone *</label>
                        <input type="tel" id="customerPhone" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="customerEmail">Email</label>
                        <input type="email" id="customerEmail">
                    </div>

                    <h3 style="color: var(--primary-color); margin-top: 20px; margin-bottom: 15px;">Itens do Pedido</h3>
                    <div style="background-color: var(--secondary-color); padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                        ${cartHtml}
                        <div style="display: flex; justify-content: space-between; padding: 12px 0; border-top: 2px solid var(--primary-color); margin-top: 10px; font-weight: bold; color: var(--primary-color);">
                            <span>TOTAL:</span>
                            <span>$ ${total}</span>
                        </div>
                    </div>
                    
                    <button type="submit" class="btn-comprar btn-block">✅ Confirmar Pedido</button>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('checkoutForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitOrder(modal, total);
        });
    }

    /**
     * Submete pedido
     */
    async submitOrder(modal, total) {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const customerName = document.getElementById('customerName').value;
        const customerId = document.getElementById('customerId').value;
        const customerPhone = document.getElementById('customerPhone').value;
        const customerEmail = document.getElementById('customerEmail').value;

        const order = db.createOrder({
            customerId: customerId || Utils.generateId(),
            customerName,
            customerPhone,
            customerEmail,
            items: cart,
            total,
            employeeId: this.currentEmployee.id,
            notes: ''
        });

        // Tenta salvar no servidor (quando estiver online)
        try {
            await fetch('/api/orders/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(order)
            }).catch(() => {
                // Se falhar, salva localmente
                db.saveData();
            });
        } catch (error) {
            // Fallback: salva localmente
            db.saveData();
        }

        localStorage.removeItem('cart');
        modal.remove();

        Utils.showNotification('Pedido criado com sucesso!', 'success');
        this.renderProdutos();
        this.renderPedidosAtivos();
    }

    /**
     * Renderiza pedidos ativos
     */
    async renderPedidosAtivos() {
        // Tenta carregar pedidos do servidor primeiro
        try {
            const response = await fetch('/api/orders/active').catch(() => null);
            if (response && response.ok) {
                const data = await response.json();
                if (data.orders) {
                    db.data.orders = data.orders;
                }
            }
        } catch (error) {
            console.log('Usando pedidos locais');
        }

        const orders = db.getOrders().filter(o => o.status !== 'completed').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const container = document.getElementById('pedidosList');

        if (orders.length === 0) {
            container.innerHTML = '<div class="pedidos-empty">Nenhum pedido ativo</div>';
            return;
        }

        let html = '';
        orders.forEach(order => {
            html += `
                <div class="pedido-item">
                    <div class="pedido-numero">Pedido #${order.id.slice(-6)}</div>
                    <div class="pedido-cliente">${order.customerName}</div>
                    <div class="pedido-status">${this.getStatusLabel(order.status)}</div>
                    <div style="display: flex; gap: 8px; margin-top: 8px;">
                        <button class="btn-action-small" onclick="app.updateOrderStatus('${order.id}', 'preparing')">Preparando</button>
                        <button class="btn-action-small" onclick="app.updateOrderStatus('${order.id}', 'ready')">Pronto</button>
                        <button class="btn-action-small" onclick="app.generateReceipt('${order.id}')">Cupom</button>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    }

    /**
     * Atualiza pedidos ativos (sem recarregar tudo)
     */
    async updatePedidosAtivos() {
        // Tenta carregar pedidos do servidor primeiro
        try {
            const response = await fetch('/api/orders/active').catch(() => null);
            if (response && response.ok) {
                const data = await response.json();
                if (data.orders) {
                    db.data.orders = data.orders;
                }
            }
        } catch (error) {
            console.log('Usando pedidos locais');
        }

        const orders = db.getOrders().filter(o => o.status !== 'completed').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const container = document.getElementById('pedidosList');

        if (!container) return;

        if (orders.length === 0) {
            container.innerHTML = '<div class="pedidos-empty">Nenhum pedido ativo</div>';
            return;
        }

        let html = '';
        orders.forEach(order => {
            html += `
                <div class="pedido-item">
                    <div class="pedido-numero">Pedido #${order.id.slice(-6)}</div>
                    <div class="pedido-cliente">${order.customerName}</div>
                    <div class="pedido-status">${this.getStatusLabel(order.status)}</div>
                    <div style="display: flex; gap: 8px; margin-top: 8px;">
                        <button class="btn-action-small" onclick="app.updateOrderStatus('${order.id}', 'preparing')">Preparando</button>
                        <button class="btn-action-small" onclick="app.updateOrderStatus('${order.id}', 'ready')">Pronto</button>
                        <button class="btn-action-small" onclick="app.generateReceipt('${order.id}')">Cupom</button>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    }

    /**
     * Atualiza status do pedido
     */
    updateOrderStatus(orderId, status) {
        db.updateOrderStatus(orderId, status);
        db.saveData();
        this.renderPedidosAtivos();
        Utils.showNotification('Status atualizado', 'success');
    }

    /**
     * Gera cupom fiscal em JPEG
     */
    generateReceipt(orderId) {
        const order = db.getOrderById(orderId);
        if (!order) return;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 400;
        canvas.height = 700;

        // Fundo branco
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Configurações de texto
        let y = 30;
        const lineHeight = 20;

        // Função auxiliar para desenhar texto
        const drawText = (text, size, bold = false, align = 'left', color = '#000') => {
            ctx.fillStyle = color;
            ctx.font = `${bold ? 'bold ' : ''}${size}px Arial`;
            ctx.textAlign = align;
            const x = align === 'center' ? canvas.width / 2 : 20;
            ctx.fillText(text, x, y);
            y += lineHeight;
        };

        // Cabeçalho
        drawText('CUPOM FISCAL', 16, true, 'center');
        drawText(db.getSettings().businessName, 12, true, 'center');
        drawText(db.getSettings().cnpj, 10, false, 'center');
        y += 10;

        // Informações do pedido
        drawText(`Pedido: ${order.id}`, 11, true);
        drawText(`Data: ${Utils.formatDate(order.createdAt)}`, 10);
        drawText(`Hora: ${Utils.formatTime(order.createdAt)}`, 10);
        y += 10;

        // Dados do cliente
        drawText('CLIENTE:', 11, true);
        drawText(`Nome: ${order.customerName}`, 10);
        drawText(`Telefone: ${order.customerPhone}`, 10);
        if (order.customerEmail) {
            drawText(`Email: ${order.customerEmail}`, 10);
        }
        y += 10;

        // Itens
        drawText('ITENS:', 11, true);
        y += 5;

        order.items.forEach(item => {
            drawText(`${item.name}`, 10, true);
            drawText(`${item.quantity}x $ ${item.price} = $ ${item.price * item.quantity}`, 10);
            y += 5;
        });

        y += 10;
        ctx.strokeStyle = '#000';
        ctx.beginPath();
        ctx.moveTo(20, y);
        ctx.lineTo(canvas.width - 20, y);
        ctx.stroke();
        y += 15;

        // Total
        ctx.fillStyle = '#000';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`TOTAL: $ ${order.total}`, 20, y);
        y += 30;

        // Rodapé
        ctx.fillStyle = '#666';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Obrigado pela compra!', canvas.width / 2, y);
        y += 15;
        ctx.fillText(new Date().toLocaleString('pt-BR'), canvas.width / 2, y);

        // Converte para JPEG e faz download
        const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
        Utils.downloadImage(dataUrl, `cupom-${order.id}.jpg`);

        // Marca como concluído
        db.updateOrderStatus(orderId, 'completed');
        db.saveData();
        this.renderPedidosAtivos();
        Utils.showNotification('Cupom gerado e pedido concluído!', 'success');
    }

    /**
     * Mostra modal de bate-ponto
     */
    showTimeclockModal() {
        const today = new Date().toISOString().split('T')[0];
        const records = db.getTimeclockRecords(this.currentEmployee.id, today);

        let recordsHtml = '';
        records.forEach(record => {
            const type = record.type === 'entry' ? '🟢 Entrada' : '🔴 Saída';
            recordsHtml += `
                <div style="display: flex; justify-content: space-between; padding: 8px; background-color: var(--secondary-color); margin-bottom: 5px; border-radius: 4px;">
                    <span>${type}</span>
                    <span>${Utils.formatTime(record.timestamp)}</span>
                </div>
            `;
        });

        const workedHours = db.calculateWorkedHours(this.currentEmployee.id, today);
        const lastRecord = records[records.length - 1];
        const isWorking = lastRecord && lastRecord.type === 'entry';

        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>⏰ Bate-Ponto</h2>
                    <button class="close-btn" onclick="this.closest('.modal').remove()">×</button>
                </div>
                
                <div style="text-align: center; margin-bottom: 20px;">
                    <div style="font-size: 48px; font-weight: bold; color: var(--primary-color); margin-bottom: 10px;" id="clockTime">00:00:00</div>
                    <div style="font-size: 14px; color: #999;">Hora atual</div>
                </div>

                <button class="btn-comprar btn-block" onclick="app.recordTimeclock(); this.closest('.modal').remove();">
                    ${isWorking ? '🔴 Bater Saída' : '🟢 Bater Entrada'}
                </button>

                <h3 style="color: var(--primary-color); margin-top: 20px; margin-bottom: 10px;">Registros de Hoje</h3>
                <div style="max-height: 200px; overflow-y: auto;">
                    ${recordsHtml || '<p style="color: #999; text-align: center;">Nenhum registro</p>'}
                </div>

                <div style="background-color: var(--light-bg); padding: 15px; border-radius: 8px; margin-top: 15px; text-align: center;">
                    <div style="font-size: 12px; color: #999;">Total de horas trabalhadas</div>
                    <div style="font-size: 24px; font-weight: bold; color: var(--primary-color);">${workedHours.toFixed(2)}h</div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Atualiza relógio
        const updateClock = () => {
            const now = new Date();
            const timeEl = modal.querySelector('#clockTime');
            if (timeEl) {
                timeEl.textContent = Utils.formatTime(now);
            }
        };

        updateClock();
        const clockInterval = setInterval(() => {
            if (document.body.contains(modal)) {
                updateClock();
            } else {
                clearInterval(clockInterval);
            }
        }, 1000);
    }

    /**
     * Registra bate-ponto
     */
    recordTimeclock() {
        const today = new Date().toISOString().split('T')[0];
        const records = db.getTimeclockRecords(this.currentEmployee.id, today);

        const lastRecord = records[records.length - 1];
        const type = !lastRecord || lastRecord.type === 'exit' ? 'entry' : 'exit';

        db.recordTimeclock(this.currentEmployee.id, type);
        db.saveData();

        const typeLabel = type === 'entry' ? 'Entrada' : 'Saída';
        Utils.showNotification(`${typeLabel} registrada com sucesso`, 'success');
    }

    /**
     * Renderiza painel do dono
     */
    renderOwnerPanel() {
        if (!this.currentUser || this.currentUser.role !== 'owner') {
            this.renderTabsPage();
            return;
        }
        this.currentPage = 'owner';
        this.appContainer.innerHTML = `
            <header>
                <div class="header-left">
                    <div class="logo">
                        <span>🥩</span>
                        <span>STEAK HOUSE - PAINEL DO DONO</span>
                    </div>
                </div>
                <div class="header-actions">
                    <button class="btn-action btn-historico" onclick="app.navigate('dashboard')">📊 Dashboard</button>
                    <button class="btn-action btn-historico" onclick="app.navigate('employees')">👥 Funcionários</button>
                    <button class="btn-action btn-historico" onclick="app.navigate('products')">🍔 Produtos</button>
                    <button class="btn-action btn-sair" data-action="logout">SAR</button>
                </div>
            </header>

            <main style="display: block; padding: 20px;">
                <div id="ownerContent"></div>
            </main>
        `;

        this.navigate('dashboard');
    }

    /**
     * Navega entre páginas do painel do dono
     */
    navigate(page) {
        const content = document.getElementById('ownerContent');
        if (!content) return;

        switch (page) {
            case 'dashboard':
                this.renderDashboard(content);
                break;
            case 'employees':
                this.renderEmployeesPage(content);
                break;
            case 'products':
                this.renderProductsPage(content);
                break;
        }
    }

    /**
     * Renderiza dashboard do dono
     */
    renderDashboard(container) {
        const orders = db.getOrders();
        const employees = db.getEmployees();
        const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
        const completedOrders = orders.filter(o => o.status === 'completed').length;
        const activeOrders = orders.filter(o => o.status !== 'completed').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        // Gera HTML dos pedidos ativos
        let activeOrdersHtml = '';
        if (activeOrders.length === 0) {
            activeOrdersHtml = '<div style="text-align: center; color: #999; padding: 40px 0; font-size: 16px;">Nenhum pedido ativo no momento</div>';
        } else {
            activeOrders.forEach(order => {
                const employee = db.getUserById(order.employeeId);
                const employeeName = employee ? employee.name : 'Desconhecido';
                const createdAt = new Date(order.createdAt);
                const dateStr = createdAt.toLocaleDateString('pt-BR');
                const timeStr = createdAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

                let itemsHtml = '';
                order.items.forEach(item => {
                    itemsHtml += `
                        <div style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid var(--border-color); font-size: 13px;">
                            <span style="color: #ccc;">${item.name} <span style="color: var(--primary-color); font-weight: bold;">x${item.quantity}</span></span>
                            <span style="color: var(--primary-color);">$ ${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                    `;
                });

                const statusColors = {
                    'pending': '#f0c040',
                    'preparing': '#4fc3f7',
                    'ready': '#81c784'
                };
                const statusColor = statusColors[order.status] || '#999';

                activeOrdersHtml += `
                    <div style="background-color: var(--light-bg); border: 1px solid var(--border-color); border-left: 4px solid ${statusColor}; border-radius: 8px; padding: 16px; margin-bottom: 16px;">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
                            <div>
                                <div style="font-size: 16px; font-weight: bold; color: var(--text-color);">Pedido #${order.id.slice(-6)}</div>
                                <div style="font-size: 13px; color: #aaa; margin-top: 2px;">📅 ${dateStr} às ${timeStr}</div>
                            </div>
                            <span style="background-color: ${statusColor}22; color: ${statusColor}; border: 1px solid ${statusColor}; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold;">${this.getStatusLabel(order.status)}</span>
                        </div>

                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px; font-size: 13px;">
                            <div><span style="color: #999;">👤 Cliente:</span> <span style="color: var(--text-color); font-weight: 600;">${order.customerName}</span></div>
                            <div><span style="color: #999;">📞 Telefone:</span> <span style="color: var(--text-color);">${order.customerPhone || '—'}</span></div>
                            <div><span style="color: #999;">✉️ Email:</span> <span style="color: var(--text-color);">${order.customerEmail || '—'}</span></div>
                            <div><span style="color: #999;">👷 Atendente:</span> <span style="color: var(--text-color);">${employeeName}</span></div>
                        </div>

                        <div style="background-color: var(--secondary-color); border-radius: 6px; padding: 10px; margin-bottom: 12px;">
                            <div style="font-size: 12px; color: #999; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px;">Itens do Pedido</div>
                            ${itemsHtml}
                            <div style="display: flex; justify-content: space-between; padding-top: 8px; margin-top: 4px; font-weight: bold; font-size: 15px;">
                                <span style="color: #ccc;">TOTAL</span>
                                <span style="color: var(--primary-color);">$ ${order.total.toFixed(2)}</span>
                            </div>
                        </div>

                        ${order.notes ? `<div style="font-size: 12px; color: #aaa; margin-bottom: 12px;">📝 Obs: ${order.notes}</div>` : ''}

                        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                            <button onclick="app.ownerFinalizeOrder('${order.id}')" style="background-color: #4caf50; color: white; border: none; padding: 8px 18px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 13px;">✅ Finalizar Pedido</button>
                            ${order.status !== 'preparing' ? `<button onclick="app.ownerUpdateOrderStatus('${order.id}', 'preparing')" style="background-color: #1976d2; color: white; border: none; padding: 8px 14px; border-radius: 6px; cursor: pointer; font-size: 13px;">👨‍🍳 Preparando</button>` : ''}
                            ${order.status !== 'ready' ? `<button onclick="app.ownerUpdateOrderStatus('${order.id}', 'ready')" style="background-color: #f57c00; color: white; border: none; padding: 8px 14px; border-radius: 6px; cursor: pointer; font-size: 13px;">🔔 Pronto</button>` : ''}
                        </div>
                    </div>
                `;
            });
        }

        container.innerHTML = `
            <h1>📊 Dashboard</h1>
            <div class="grid grid-4">
                <div class="card">
                    <div class="card-header">Total de Pedidos</div>
                    <div style="font-size: 32px; font-weight: bold; color: var(--primary-color);">${orders.length}</div>
                </div>
                <div class="card">
                    <div class="card-header">Pedidos Concluídos</div>
                    <div style="font-size: 32px; font-weight: bold; color: var(--primary-color);">${completedOrders}</div>
                </div>
                <div class="card">
                    <div class="card-header">Receita Total</div>
                    <div style="font-size: 32px; font-weight: bold; color: var(--primary-color);">$ ${totalRevenue}</div>
                </div>
                <div class="card">
                    <div class="card-header">Funcionários</div>
                    <div style="font-size: 32px; font-weight: bold; color: var(--primary-color);">${employees.length}</div>
                </div>
            </div>

            <div style="margin-top: 30px;">
                <h2 style="color: var(--text-color); margin-bottom: 16px; display: flex; align-items: center; gap: 10px;">
                    🧾 Pedidos Ativos
                    <span style="background-color: var(--primary-color); color: #000; font-size: 13px; font-weight: bold; padding: 2px 10px; border-radius: 12px;">${activeOrders.length}</span>
                </h2>
                <div id="ownerActiveOrders">
                    ${activeOrdersHtml}
                </div>
            </div>
        `;
    }

    /**
     * Finaliza pedido pelo painel do dono e gera cupom fiscal
     */
    ownerFinalizeOrder(orderId) {
        if (confirm('Confirmar finalização deste pedido?')) {
            // Gera o cupom fiscal
            this.generateReceiptForOwner(orderId);
        }
    }

    /**
     * Gera cupom fiscal para o pedido (versão do dono)
     */
    generateReceiptForOwner(orderId) {
        const order = db.getOrderById(orderId);
        if (!order) return;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 400;
        canvas.height = 700;

        // Fundo branco
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Configurações de texto
        let y = 30;
        const lineHeight = 20;

        // Função auxiliar para desenhar texto
        const drawText = (text, size, bold = false, align = 'left', color = '#000') => {
            ctx.fillStyle = color;
            ctx.font = `${bold ? 'bold ' : ''}${size}px Arial`;
            ctx.textAlign = align;
            const x = align === 'center' ? canvas.width / 2 : 20;
            ctx.fillText(text, x, y);
            y += lineHeight;
        };

        // Cabeçalho
        drawText('CUPOM FISCAL', 16, true, 'center');
        drawText(db.getSettings().businessName, 12, true, 'center');
        drawText(db.getSettings().cnpj, 10, false, 'center');
        y += 10;

        // Informações do pedido
        drawText(`Pedido: ${order.id}`, 11, true);
        drawText(`Data: ${Utils.formatDate(order.createdAt)}`, 10);
        drawText(`Hora: ${Utils.formatTime(order.createdAt)}`, 10);
        y += 10;

        // Dados do cliente
        drawText('CLIENTE:', 11, true);
        drawText(`Nome: ${order.customerName}`, 10);
        drawText(`Telefone: ${order.customerPhone}`, 10);
        if (order.customerEmail) {
            drawText(`Email: ${order.customerEmail}`, 10);
        }
        y += 10;

        // Itens
        drawText('ITENS:', 11, true);
        y += 5;

        order.items.forEach(item => {
            drawText(`${item.name}`, 10, true);
            drawText(`${item.quantity}x $ ${item.price} = $ ${item.price * item.quantity}`, 10);
            y += 5;
        });

        y += 10;
        ctx.strokeStyle = '#000';
        ctx.beginPath();
        ctx.moveTo(20, y);
        ctx.lineTo(canvas.width - 20, y);
        ctx.stroke();
        y += 15;

        // Total
        ctx.fillStyle = '#000';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`TOTAL: $ ${order.total}`, 20, y);
        y += 30;

        // Rodapé
        ctx.fillStyle = '#666';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Obrigado pela compra!', canvas.width / 2, y);
        y += 15;
        ctx.fillText(new Date().toLocaleString('pt-BR'), canvas.width / 2, y);

        // Converte para JPEG e faz download
        const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
        Utils.downloadImage(dataUrl, `cupom-${order.id}.jpg`);

        // Marca como concluído
        db.updateOrderStatus(orderId, 'completed');
        db.saveData();
        this.renderDashboard(document.getElementById('ownerContent'));
        Utils.showNotification('Cupom gerado e pedido finalizado com sucesso!', 'success');
    }

    /**
     * Atualiza status do pedido pelo painel do dono
     */
    ownerUpdateOrderStatus(orderId, status) {
        db.updateOrderStatus(orderId, status);
        db.saveData();
        const labels = { 'preparing': 'Em preparo', 'ready': 'Pronto para entrega' };
        Utils.showNotification(`Status atualizado: ${labels[status] || status}`, 'success');
        this.renderDashboard(document.getElementById('ownerContent'));
    }

    /**
     * Renderiza página de funcionários
     */
    renderEmployeesPage(container) {
        const employees = db.getEmployees();

        let html = `
            <h1>👥 Funcionários</h1>
            <button class="btn-comprar" onclick="app.showAddEmployeeModal()">➕ Novo Funcionário</button>
            
            <table style="margin-top: 20px;">
                <thead>
                    <tr>
                        <th>Nome</th>
                        <th>Email</th>
                        <th>Telefone</th>
                        <th>Cargo</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
        `;

        employees.forEach(emp => {
            html += `
                <tr>
                    <td>${emp.name}</td>
                    <td>${emp.email}</td>
                    <td>${emp.phone}</td>
                    <td><span style="background-color: var(--light-bg); padding: 5px 10px; border-radius: 4px;">${emp.role}</span></td>
                    <td>
                        <button class="btn-action-small" onclick="app.showEditEmployeeModal('${emp.id}')">Editar</button>
                        <button class="btn-action-small" onclick="app.deleteEmployee('${emp.id}')" style="background-color: var(--danger-color);">Demitir</button>
                    </td>
                </tr>
            `;
        });

        html += `
                </tbody>
            </table>
        `;

        container.innerHTML = html;
    }

    /**
     * Mostra modal para adicionar funcionário
     */
    showAddEmployeeModal() {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>➕ Novo Funcionário</h2>
                    <button class="close-btn" onclick="this.closest('.modal').remove()">×</button>
                </div>
                
                <form id="employeeForm">
                    <div class="form-group">
                        <label for="empName">Nome *</label>
                        <input type="text" id="empName" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="empEmail">Email *</label>
                        <input type="email" id="empEmail" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="empPhone">Telefone</label>
                        <input type="tel" id="empPhone">
                    </div>
                    
                    <div class="form-group">
                        <label for="empPassword">Senha *</label>
                        <input type="password" id="empPassword" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="empRole">Cargo</label>
                        <select id="empRole">
                            <option value="employee">Funcionário</option>
                            <option value="manager">Gerente</option>
                        </select>
                    </div>
                    
                    <button type="submit" class="btn-comprar btn-block">Adicionar</button>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('employeeForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addEmployee(modal);
        });
    }

    /**
     * Adiciona funcionário
     */
    addEmployee(modal) {
        const name = document.getElementById('empName').value;
        const email = document.getElementById('empEmail').value;
        const phone = document.getElementById('empPhone').value;
        const password = document.getElementById('empPassword').value;
        const role = document.getElementById('empRole').value;

        db.addUser({
            name,
            email,
            phone,
            password,
            role
        });

        db.saveData();
        modal.remove();
        Utils.showNotification('Funcionário adicionado com sucesso', 'success');
        this.renderEmployeesPage(document.getElementById('ownerContent'));
    }

    /**
     * Mostra modal para editar funcionário
     */
    showEditEmployeeModal(employeeId) {
        const employee = db.getUserById(employeeId);
        if (!employee) return;

        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>✏️ Editar Funcionário</h2>
                    <button class="close-btn" onclick="this.closest('.modal').remove()">×</button>
                </div>
                
                <form id="editEmployeeForm">
                    <div class="form-group">
                        <label for="empName">Nome</label>
                        <input type="text" id="empName" value="${employee.name}">
                    </div>
                    
                    <div class="form-group">
                        <label for="empRole">Cargo</label>
                        <select id="empRole">
                            <option value="employee" ${employee.role === 'employee' ? 'selected' : ''}>Funcionário</option>
                            <option value="manager" ${employee.role === 'manager' ? 'selected' : ''}>Gerente</option>
                        </select>
                    </div>
                    
                    <button type="submit" class="btn-comprar btn-block">Salvar</button>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('editEmployeeForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('empName').value;
            const role = document.getElementById('empRole').value;

            db.updateUser(employeeId, { name, role });
            db.saveData();
            modal.remove();
            Utils.showNotification('Funcionário atualizado', 'success');
            this.renderEmployeesPage(document.getElementById('ownerContent'));
        });
    }

    /**
     * Deleta funcionário
     */
    deleteEmployee(employeeId) {
        if (confirm('Tem certeza que deseja demitir este funcionário?')) {
            db.deleteUser(employeeId);
            db.saveData();
            Utils.showNotification('Funcionário demitido', 'success');
            this.renderEmployeesPage(document.getElementById('ownerContent'));
        }
    }

    /**
     * Renderiza página de produtos
     */
    renderProductsPage(container) {
        const products = db.getProducts();

        let html = `
            <h1>🍔 Produtos</h1>
            <button class="btn-comprar" onclick="app.showAddProductModal()">➕ Novo Produto</button>
            
            <div class="grid grid-3" style="margin-top: 20px;">
        `;

        products.forEach(product => {
            html += `
                <div class="card">
                    <div style="font-size: 40px; text-align: center; margin-bottom: 10px;">${product.icon}</div>
                    <div class="card-header">${product.name}</div>
                    <p style="color: #999; font-size: 12px;">${product.description}</p>
                    <p style="color: var(--primary-color); font-weight: bold; margin: 10px 0;">$ ${product.price}</p>
                    <div style="display: flex; gap: 10px;">
                        <button class="btn-action-small" onclick="app.showEditProductModal('${product.id}')">Editar</button>
                        <button class="btn-action-small" onclick="app.deleteProduct('${product.id}')" style="background-color: var(--danger-color);">Deletar</button>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        container.innerHTML = html;
    }

    /**
     * Mostra modal para adicionar produto
     */
    showAddProductModal() {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>➕ Novo Produto</h2>
                    <button class="close-btn" onclick="this.closest('.modal').remove()">×</button>
                </div>
                
                <form id="productForm">
                    <div class="form-group">
                        <label for="prodName">Nome *</label>
                        <input type="text" id="prodName" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="prodDesc">Descrição</label>
                        <textarea id="prodDesc" style="resize: vertical; min-height: 60px;"></textarea>
                    </div>
                    
                    <div class="form-group">
                        <label for="prodPrice">Preço *</label>
                        <input type="number" id="prodPrice" step="1" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="prodIcon">Ícone (emoji)</label>
                        <input type="text" id="prodIcon" value="🥩" maxlength="2">
                    </div>
                    
                    <button type="submit" class="btn-comprar btn-block">Adicionar</button>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('productForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addProduct(modal);
        });
    }

    /**
     * Adiciona produto
     */
    addProduct(modal) {
        const name = document.getElementById('prodName').value;
        const description = document.getElementById('prodDesc').value;
        const price = parseInt(document.getElementById('prodPrice').value);
        const icon = document.getElementById('prodIcon').value || '🥩';

        db.addProduct({
            name,
            description,
            price,
            icon,
            category: 'produtos'
        });

        db.saveData();
        modal.remove();
        Utils.showNotification('Produto adicionado', 'success');
        this.renderProductsPage(document.getElementById('ownerContent'));
    }

    /**
     * Mostra modal para editar produto
     */
    showEditProductModal(productId) {
        const product = db.getProductById(productId);
        if (!product) return;

        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>✏️ Editar Produto</h2>
                    <button class="close-btn" onclick="this.closest('.modal').remove()">×</button>
                </div>
                
                <form id="editProductForm">
                    <div class="form-group">
                        <label for="prodName">Nome</label>
                        <input type="text" id="prodName" value="${product.name}">
                    </div>
                    
                    <div class="form-group">
                        <label for="prodDesc">Descrição</label>
                        <textarea id="prodDesc" style="resize: vertical; min-height: 60px;">${product.description}</textarea>
                    </div>
                    
                    <div class="form-group">
                        <label for="prodPrice">Preço</label>
                        <input type="number" id="prodPrice" step="1" value="${product.price}">
                    </div>
                    
                    <div class="form-group">
                        <label for="prodIcon">Ícone</label>
                        <input type="text" id="prodIcon" value="${product.icon}" maxlength="2">
                    </div>
                    
                    <button type="submit" class="btn-comprar btn-block">Salvar</button>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('editProductForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('prodName').value;
            const description = document.getElementById('prodDesc').value;
            const price = parseInt(document.getElementById('prodPrice').value);
            const icon = document.getElementById('prodIcon').value;

            db.updateProduct(productId, { name, description, price, icon });
            db.saveData();
            modal.remove();
            Utils.showNotification('Produto atualizado', 'success');
            this.renderProductsPage(document.getElementById('ownerContent'));
        });
    }

    /**
     * Deleta produto
     */
    deleteProduct(productId) {
        if (confirm('Tem certeza que deseja deletar este produto?')) {
            db.deleteProduct(productId);
            db.saveData();
            Utils.showNotification('Produto deletado', 'success');
            this.renderProductsPage(document.getElementById('ownerContent'));
        }
    }

    /**
     * Obtém label do status
     */
    getStatusLabel(status) {
        const labels = {
            'pending': '⏳ Pendente',
            'preparing': '👨‍🍳 Preparando',
            'ready': '✅ Pronto',
            'completed': '🎉 Concluído'
        };
        return labels[status] || status;
    }

    /**
     * Logout
     */
    logout() {
        this.currentEmployee = null;
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        localStorage.removeItem('authToken');
        this.renderTabsPage();
        Utils.showNotification('Logout realizado', 'success');
    }
}

// Instancia aplicação quando DOM está pronto
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
