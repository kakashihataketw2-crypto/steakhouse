/**
 * Módulo de Banco de Dados
 * Gerencia dados locais em JSON
 */

class Database {
    constructor() {
        this.data = null;
        this.dataUrl = '/data/database.json';
    }

    /**
     * Carrega dados do arquivo JSON
     * @returns {Promise<Object>}
     */
    async loadData() {
        try {
            const response = await fetch(this.dataUrl);
            if (!response.ok) {
                throw new Error('Erro ao carregar banco de dados');
            }
            this.data = await response.json();
            return this.data;
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
            // Retorna estrutura padrão se falhar
            this.data = this.getDefaultData();
            return this.data;
        }
    }

    /**
     * Salva dados no localStorage (para ambiente de desenvolvimento)
     * Em produção, usar API para salvar no servidor
     */
    async saveData() {
        try {
            // Tenta salvar via API
            const response = await fetch('/api/db/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(this.data)
            }).catch(() => {
                // Fallback: salva no localStorage
                localStorage.setItem('database', JSON.stringify(this.data));
                return { ok: true };
            });

            if (!response.ok) {
                throw new Error('Erro ao salvar dados');
            }

            return true;
        } catch (error) {
            console.error('Erro ao salvar dados:', error);
            return false;
        }
    }

    /**
     * Retorna estrutura padrão do banco de dados
     * @private
     */
    getDefaultData() {
        return {
            users: [],
            products: [],
            orders: [],
            timeclock: [],
            settings: {
                businessName: 'Lanchonete',
                businessPhone: '',
                businessAddress: '',
                businessCity: '',
                businessState: '',
                cnpj: '',
                taxRate: 0.15,
                currency: 'BRL'
            }
        };
    }

    /**
     * Busca usuário por ID
     * @param {string} userId
     * @returns {Object|null}
     */
    getUserById(userId) {
        if (!this.data) return null;
        return this.data.users.find(u => u.id === userId) || null;
    }

    /**
     * Busca usuário por email
     * @param {string} email
     * @returns {Object|null}
     */
    getUserByEmail(email) {
        if (!this.data) return null;
        return this.data.users.find(u => u.email === email) || null;
    }

    /**
     * Obtém todos os usuários ativos
     * @returns {Array}
     */
    getActiveUsers() {
        if (!this.data) return [];
        return this.data.users.filter(u => u.active);
    }

    /**
     * Obtém todos os funcionários
     * @returns {Array}
     */
    getEmployees() {
        if (!this.data) return [];
        return this.data.users.filter(u => u.active && u.role !== 'owner');
    }

    /**
     * Adiciona novo usuário
     * @param {Object} userData
     * @returns {Object}
     */
    addUser(userData) {
        const newUser = {
            id: `user-${Date.now()}`,
            ...userData,
            createdAt: new Date().toISOString(),
            active: true
        };
        this.data.users.push(newUser);
        return newUser;
    }

    /**
     * Atualiza usuário
     * @param {string} userId
     * @param {Object} updates
     * @returns {Object|null}
     */
    updateUser(userId, updates) {
        const user = this.getUserById(userId);
        if (!user) return null;
        Object.assign(user, updates);
        return user;
    }

    /**
     * Deleta usuário (soft delete)
     * @param {string} userId
     * @returns {boolean}
     */
    deleteUser(userId) {
        const user = this.getUserById(userId);
        if (!user) return false;
        user.active = false;
        return true;
    }

    /**
     * Obtém todos os produtos
     * @returns {Array}
     */
    getProducts() {
        if (!this.data) return [];
        return this.data.products.filter(p => p.active);
    }

    /**
     * Busca produto por ID
     * @param {string} productId
     * @returns {Object|null}
     */
    getProductById(productId) {
        if (!this.data) return null;
        return this.data.products.find(p => p.id === productId) || null;
    }

    /**
     * Obtém produtos por categoria
     * @param {string} category
     * @returns {Array}
     */
    getProductsByCategory(category) {
        if (!this.data) return [];
        return this.data.products.filter(p => p.active && p.category === category);
    }

    /**
     * Adiciona novo produto
     * @param {Object} productData
     * @returns {Object}
     */
    addProduct(productData) {
        const newProduct = {
            id: `prod-${Date.now()}`,
            ...productData,
            active: true
        };
        this.data.products.push(newProduct);
        return newProduct;
    }

    /**
     * Atualiza produto
     * @param {string} productId
     * @param {Object} updates
     * @returns {Object|null}
     */
    updateProduct(productId, updates) {
        const product = this.getProductById(productId);
        if (!product) return null;
        Object.assign(product, updates);
        return product;
    }

    /**
     * Deleta produto (soft delete)
     * @param {string} productId
     * @returns {boolean}
     */
    deleteProduct(productId) {
        const product = this.getProductById(productId);
        if (!product) return false;
        product.active = false;
        return true;
    }

    /**
     * Obtém todos os pedidos
     * @returns {Array}
     */
    getOrders() {
        if (!this.data) return [];
        return this.data.orders;
    }

    /**
     * Busca pedido por ID
     * @param {string} orderId
     * @returns {Object|null}
     */
    getOrderById(orderId) {
        if (!this.data) return null;
        return this.data.orders.find(o => o.id === orderId) || null;
    }

    /**
     * Obtém pedidos de um cliente
     * @param {string} customerId
     * @returns {Array}
     */
    getOrdersByCustomer(customerId) {
        if (!this.data) return [];
        return this.data.orders.filter(o => o.customerId === customerId);
    }

    /**
     * Obtém pedidos por status
     * @param {string} status
     * @returns {Array}
     */
    getOrdersByStatus(status) {
        if (!this.data) return [];
        return this.data.orders.filter(o => o.status === status);
    }

    /**
     * Cria novo pedido
     * @param {Object} orderData
     * @returns {Object}
     */
    createOrder(orderData) {
        const newOrder = {
            id: `order-${Date.now()}`,
            ...orderData,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        this.data.orders.push(newOrder);
        return newOrder;
    }

    /**
     * Atualiza status do pedido
     * @param {string} orderId
     * @param {string} status
     * @returns {Object|null}
     */
    updateOrderStatus(orderId, status) {
        const order = this.getOrderById(orderId);
        if (!order) return null;
        order.status = status;
        if (status === 'completed') {
            order.completedAt = new Date().toISOString();
        }
        return order;
    }

    /**
     * Registra entrada/saída no bate-ponto
     * @param {string} employeeId
     * @param {string} type - 'entry' ou 'exit'
     * @returns {Object}
     */
    recordTimeclock(employeeId, type) {
        const entry = {
            id: `clock-${Date.now()}`,
            employeeId,
            type,
            timestamp: new Date().toISOString(),
            date: new Date().toISOString().split('T')[0]
        };
        this.data.timeclock.push(entry);
        return entry;
    }

    /**
     * Obtém registros de bate-ponto de um funcionário
     * @param {string} employeeId
     * @param {string} date - Formato YYYY-MM-DD (opcional)
     * @returns {Array}
     */
    getTimeclockRecords(employeeId, date = null) {
        if (!this.data) return [];
        let records = this.data.timeclock.filter(r => r.employeeId === employeeId);
        if (date) {
            records = records.filter(r => r.date === date);
        }
        return records.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    }

    /**
     * Calcula horas trabalhadas em um dia
     * @param {string} employeeId
     * @param {string} date
     * @returns {number} Horas trabalhadas
     */
    calculateWorkedHours(employeeId, date) {
        const records = this.getTimeclockRecords(employeeId, date);
        let totalMinutes = 0;

        for (let i = 0; i < records.length - 1; i += 2) {
            if (records[i].type === 'entry' && records[i + 1] && records[i + 1].type === 'exit') {
                const entry = new Date(records[i].timestamp);
                const exit = new Date(records[i + 1].timestamp);
                totalMinutes += (exit - entry) / (1000 * 60);
            }
        }

        return totalMinutes / 60;
    }

    /**
     * Obtém configurações
     * @returns {Object}
     */
    getSettings() {
        if (!this.data) return this.getDefaultData().settings;
        return this.data.settings;
    }

    /**
     * Atualiza configurações
     * @param {Object} updates
     * @returns {Object}
     */
    updateSettings(updates) {
        if (!this.data) return null;
        Object.assign(this.data.settings, updates);
        return this.data.settings;
    }
}

// Instância global
const db = new Database();
