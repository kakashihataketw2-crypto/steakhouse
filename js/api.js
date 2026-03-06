/**
 * Módulo de API
 * Gerencia chamadas HTTP para o backend
 */

class API {
    constructor() {
        this.baseUrl = '/api';
        this.timeout = 10000;
    }

    /**
     * Realiza requisição HTTP
     * @private
     */
    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        // Adiciona token de autenticação se disponível
        if (auth.getToken()) {
            config.headers['Authorization'] = `Bearer ${auth.getToken()}`;
        }

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), this.timeout);

            const response = await fetch(url, {
                ...config,
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Erro na requisição:', error);
            throw error;
        }
    }

    /**
     * GET
     */
    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    }

    /**
     * POST
     */
    post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    /**
     * PUT
     */
    put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    /**
     * DELETE
     */
    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }

    /**
     * AUTENTICAÇÃO
     */

    async login(email, password) {
        return this.post('/auth/login', { email, password });
    }

    async logout() {
        return this.post('/auth/logout', {});
    }

    async registerEmployee(userData) {
        return this.post('/auth/register', userData);
    }

    /**
     * PRODUTOS
     */

    async getProducts() {
        return this.get('/products');
    }

    async getProductById(productId) {
        return this.get(`/products/${productId}`);
    }

    async getProductsByCategory(category) {
        return this.get(`/products/category/${category}`);
    }

    async createProduct(productData) {
        return this.post('/products', productData);
    }

    async updateProduct(productId, productData) {
        return this.put(`/products/${productId}`, productData);
    }

    async deleteProduct(productId) {
        return this.delete(`/products/${productId}`);
    }

    /**
     * PEDIDOS
     */

    async getOrders() {
        return this.get('/orders');
    }

    async getOrderById(orderId) {
        return this.get(`/orders/${orderId}`);
    }

    async getOrdersByStatus(status) {
        return this.get(`/orders/status/${status}`);
    }

    async getMyOrders() {
        return this.get('/orders/my-orders');
    }

    async createOrder(orderData) {
        return this.post('/orders', orderData);
    }

    async updateOrderStatus(orderId, status) {
        return this.put(`/orders/${orderId}/status`, { status });
    }

    async getOrderReceipt(orderId) {
        return this.get(`/orders/${orderId}/receipt`);
    }

    /**
     * FUNCIONÁRIOS
     */

    async getEmployees() {
        return this.get('/employees');
    }

    async getEmployeeById(employeeId) {
        return this.get(`/employees/${employeeId}`);
    }

    async updateEmployee(employeeId, employeeData) {
        return this.put(`/employees/${employeeId}`, employeeData);
    }

    async deleteEmployee(employeeId) {
        return this.delete(`/employees/${employeeId}`);
    }

    async changeEmployeeRole(employeeId, role) {
        return this.put(`/employees/${employeeId}/role`, { role });
    }

    /**
     * BATE-PONTO
     */

    async recordTimeclock(type) {
        return this.post('/timeclock', { type });
    }

    async getTimeclockRecords(date = null) {
        const endpoint = date ? `/timeclock?date=${date}` : '/timeclock';
        return this.get(endpoint);
    }

    async getEmployeeTimeclock(employeeId, date = null) {
        const endpoint = date ? `/timeclock/${employeeId}?date=${date}` : `/timeclock/${employeeId}`;
        return this.get(endpoint);
    }

    /**
     * RELATÓRIOS
     */

    async getReports(type, filters = {}) {
        const params = new URLSearchParams(filters);
        return this.get(`/reports/${type}?${params}`);
    }

    async getSalesReport(startDate, endDate) {
        return this.getReports('sales', { startDate, endDate });
    }

    async getEmployeeReport(employeeId, startDate, endDate) {
        return this.getReports('employee', { employeeId, startDate, endDate });
    }

    /**
     * CONFIGURAÇÕES
     */

    async getSettings() {
        return this.get('/settings');
    }

    async updateSettings(settingsData) {
        return this.put('/settings', settingsData);
    }
}

// Instância global
const api = new API();
