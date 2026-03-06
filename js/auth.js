/**
 * Módulo de Autenticação
 * Gerencia login, logout e controle de acesso
 */

class Auth {
    constructor() {
        this.currentUser = this.loadFromLocalStorage();
        this.isAuthenticated = !!this.currentUser;
    }

    /**
     * Realiza login do usuário
     * @param {string} email - Email do usuário
     * @param {string} password - Senha do usuário
     * @returns {Promise<Object>} Dados do usuário autenticado
     */
    async login(email, password) {
        try {
            // Simula chamada à API
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            }).catch(() => {
                // Fallback para dados locais se API não estiver disponível
                return this.loginLocal(email, password);
            });

            if (!response || !response.ok) {
                throw new Error('Credenciais inválidas');
            }

            const data = await response.json();
            this.currentUser = data.user;
            this.saveToLocalStorage();
            this.isAuthenticated = true;

            return this.currentUser;
        } catch (error) {
            console.error('Erro ao fazer login:', error);
            throw error;
        }
    }

    /**
     * Login local usando dados JSON
     * @private
     */
    loginLocal(email, password) {
        return new Promise((resolve, reject) => {
            const db = new Database();
            db.loadData().then(() => {
                const user = db.data.users.find(u => u.email === email && u.password === password);
                
                if (!user) {
                    reject(new Error('Credenciais inválidas'));
                    return;
                }

                if (!user.active) {
                    reject(new Error('Usuário inativo'));
                    return;
                }

                resolve({
                    ok: true,
                    json: () => Promise.resolve({ user })
                });
            });
        });
    }

    /**
     * Realiza logout do usuário
     */
    logout() {
        this.currentUser = null;
        this.isAuthenticated = false;
        localStorage.removeItem('currentUser');
        localStorage.removeItem('authToken');
    }

    /**
     * Verifica se o usuário está autenticado
     * @returns {boolean}
     */
    isLoggedIn() {
        return this.isAuthenticated && !!this.currentUser;
    }

    /**
     * Obtém o usuário atual
     * @returns {Object|null}
     */
    getCurrentUser() {
        return this.currentUser;
    }

    /**
     * Verifica se o usuário tem uma role específica
     * @param {string} role - Role a verificar
     * @returns {boolean}
     */
    hasRole(role) {
        return this.currentUser && this.currentUser.role === role;
    }

    /**
     * Verifica se o usuário é dono
     * @returns {boolean}
     */
    isOwner() {
        return this.hasRole('owner');
    }

    /**
     * Verifica se o usuário é gerente
     * @returns {boolean}
     */
    isManager() {
        return this.hasRole('manager') || this.hasRole('owner');
    }

    /**
     * Verifica se o usuário é funcionário
     * @returns {boolean}
     */
    isEmployee() {
        return this.currentUser && ['employee', 'manager', 'owner'].includes(this.currentUser.role);
    }

    /**
     * Salva usuário no localStorage
     * @private
     */
    saveToLocalStorage() {
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        localStorage.setItem('authToken', this.generateToken());
    }

    /**
     * Carrega usuário do localStorage
     * @private
     */
    loadFromLocalStorage() {
        const user = localStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    }

    /**
     * Gera um token JWT simples
     * @private
     */
    generateToken() {
        const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
        const payload = btoa(JSON.stringify({
            userId: this.currentUser.id,
            email: this.currentUser.email,
            role: this.currentUser.role,
            iat: Math.floor(Date.now() / 1000)
        }));
        const signature = btoa('secret-key');
        return `${header}.${payload}.${signature}`;
    }

    /**
     * Obtém o token de autenticação
     * @returns {string|null}
     */
    getToken() {
        return localStorage.getItem('authToken');
    }

    /**
     * Registra um novo usuário (apenas para dono)
     * @param {Object} userData - Dados do novo usuário
     * @returns {Promise<Object>}
     */
    async registerEmployee(userData) {
        if (!this.isOwner()) {
            throw new Error('Apenas o dono pode registrar funcionários');
        }

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getToken()}`
                },
                body: JSON.stringify(userData)
            }).catch(() => {
                // Fallback para dados locais
                return this.registerEmployeeLocal(userData);
            });

            if (!response || !response.ok) {
                throw new Error('Erro ao registrar funcionário');
            }

            return await response.json();
        } catch (error) {
            console.error('Erro ao registrar funcionário:', error);
            throw error;
        }
    }

    /**
     * Registra funcionário localmente
     * @private
     */
    registerEmployeeLocal(userData) {
        return new Promise((resolve, reject) => {
            const db = new Database();
            db.loadData().then(() => {
                const newUser = {
                    id: `emp-${Date.now()}`,
                    ...userData,
                    createdAt: new Date().toISOString(),
                    active: true
                };

                db.data.users.push(newUser);
                db.saveData().then(() => {
                    resolve({
                        ok: true,
                        json: () => Promise.resolve({ user: newUser })
                    });
                }).catch(reject);
            });
        });
    }
}

// Instância global
const auth = new Auth();
