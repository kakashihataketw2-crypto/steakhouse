/**
 * Servidor Backend - Express.js
 * API para o sistema de lanchonete
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'sua-chave-secreta-aqui';
const DB_FILE = path.join(__dirname, 'data', 'database.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// Carrega banco de dados
let database = {};

function loadDatabase() {
    try {
        const data = fs.readFileSync(DB_FILE, 'utf8');
        database = JSON.parse(data);
    } catch (error) {
        console.error('Erro ao carregar banco de dados:', error);
        database = {
            users: [],
            products: [],
            orders: [],
            timeclock: [],
            settings: {}
        };
    }
}

function saveDatabase() {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(database, null, 2));
    } catch (error) {
        console.error('Erro ao salvar banco de dados:', error);
    }
}

// Middleware de autenticação
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Token não fornecido' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Token inválido' });
        }
        req.user = user;
        next();
    });
}

// Middleware de autorização
function authorizeRole(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Acesso negado' });
        }
        next();
    };
}

// ===== AUTENTICAÇÃO =====

app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    const user = database.users.find(u => u.email === email && u.password === password);

    if (!user || !user.active) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
    );

    res.json({
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone
        },
        token
    });
});

app.post('/api/auth/logout', authenticateToken, (req, res) => {
    res.json({ message: 'Logout realizado com sucesso' });
});

app.post('/api/auth/register', authenticateToken, authorizeRole('owner'), (req, res) => {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
    }

    if (database.users.find(u => u.email === email)) {
        return res.status(400).json({ error: 'Email já cadastrado' });
    }

    const newUser = {
        id: `emp-${Date.now()}`,
        name,
        email,
        password,
        phone: phone || '',
        role: role || 'employee',
        createdAt: new Date().toISOString(),
        active: true
    };

    database.users.push(newUser);
    saveDatabase();

    res.status(201).json({
        user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            phone: newUser.phone
        }
    });
});

// ===== PRODUTOS =====

app.get('/api/products', (req, res) => {
    const products = database.products.filter(p => p.active);
    res.json(products);
});

app.get('/api/products/:id', (req, res) => {
    const product = database.products.find(p => p.id === req.params.id && p.active);
    if (!product) {
        return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json(product);
});

app.get('/api/products/category/:category', (req, res) => {
    const products = database.products.filter(p => p.category === req.params.category && p.active);
    res.json(products);
});

app.post('/api/products', authenticateToken, authorizeRole('owner', 'manager'), (req, res) => {
    const { name, description, price, icon, category } = req.body;

    if (!name || !price) {
        return res.status(400).json({ error: 'Nome e preço são obrigatórios' });
    }

    const newProduct = {
        id: `prod-${Date.now()}`,
        name,
        description: description || '',
        price: parseFloat(price),
        icon: icon || '🍔',
        category: category || 'combos',
        active: true
    };

    database.products.push(newProduct);
    saveDatabase();

    res.status(201).json(newProduct);
});

app.put('/api/products/:id', authenticateToken, authorizeRole('owner', 'manager'), (req, res) => {
    const product = database.products.find(p => p.id === req.params.id);
    if (!product) {
        return res.status(404).json({ error: 'Produto não encontrado' });
    }

    Object.assign(product, req.body);
    saveDatabase();
    res.json(product);
});

app.delete('/api/products/:id', authenticateToken, authorizeRole('owner', 'manager'), (req, res) => {
    const product = database.products.find(p => p.id === req.params.id);
    if (!product) {
        return res.status(404).json({ error: 'Produto não encontrado' });
    }

    product.active = false;
    saveDatabase();
    res.json({ message: 'Produto deletado com sucesso' });
});

// ===== PEDIDOS =====

// Endpoint para criar pedido (sem autenticação - para clientes)
app.post('/api/orders/create', (req, res) => {
    const { customerId, customerName, customerPhone, customerEmail, items, total, employeeId, notes } = req.body;

    if (!customerName || !items || items.length === 0) {
        return res.status(400).json({ error: 'Dados do pedido incompletos' });
    }

    const newOrder = {
        id: `order-${Date.now()}`,
        customerId: customerId || `cust-${Date.now()}`,
        customerName,
        customerPhone: customerPhone || '',
        customerEmail: customerEmail || '',
        items,
        total: parseFloat(total) || 0,
        status: 'pending',
        employeeId: employeeId || 'cliente',
        createdAt: new Date().toISOString(),
        notes: notes || ''
    };

    database.orders.push(newOrder);
    saveDatabase();

    res.status(201).json(newOrder);
});

// Endpoint para listar pedidos ativos (sem autenticação)
app.get('/api/orders/active', (req, res) => {
    const orders = database.orders.filter(o => o.status !== 'completed');
    res.json({ orders });
});

app.get('/api/orders', authenticateToken, (req, res) => {
    const orders = database.orders;
    res.json(orders);
});

app.get('/api/orders/:id', authenticateToken, (req, res) => {
    const order = database.orders.find(o => o.id === req.params.id);
    if (!order) {
        return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    res.json(order);
});

app.get('/api/orders/status/:status', authenticateToken, (req, res) => {
    const orders = database.orders.filter(o => o.status === req.params.status);
    res.json(orders);
});

app.post('/api/orders', authenticateToken, (req, res) => {
    const { customerId, customerName, customerPhone, customerEmail, items, total, notes } = req.body;

    if (!customerName || !items || items.length === 0) {
        return res.status(400).json({ error: 'Dados do pedido incompletos' });
    }

    const newOrder = {
        id: `order-${Date.now()}`,
        customerId: customerId || `cust-${Date.now()}`,
        customerName,
        customerPhone: customerPhone || '',
        customerEmail: customerEmail || '',
        items,
        total: parseFloat(total) || 0,
        status: 'pending',
        employeeId: req.user.id,
        createdAt: new Date().toISOString(),
        notes: notes || ''
    };

    database.orders.push(newOrder);
    saveDatabase();

    res.status(201).json(newOrder);
});

app.put('/api/orders/:id/status', authenticateToken, (req, res) => {
    const { status } = req.body;
    const order = database.orders.find(o => o.id === req.params.id);

    if (!order) {
        return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    order.status = status;
    if (status === 'completed') {
        order.completedAt = new Date().toISOString();
    }

    saveDatabase();
    res.json(order);
});

app.get('/api/orders/:id/receipt', authenticateToken, (req, res) => {
    const order = database.orders.find(o => o.id === req.params.id);
    if (!order) {
        return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    // Retorna dados para gerar cupom
    res.json({
        order,
        business: database.settings
    });
});

// ===== FUNCIONÁRIOS =====

app.get('/api/employees', authenticateToken, authorizeRole('owner', 'manager'), (req, res) => {
    const employees = database.users.filter(u => u.active && u.role !== 'owner');
    res.json(employees);
});

app.get('/api/employees/:id', authenticateToken, authorizeRole('owner', 'manager'), (req, res) => {
    const employee = database.users.find(u => u.id === req.params.id && u.active);
    if (!employee) {
        return res.status(404).json({ error: 'Funcionário não encontrado' });
    }
    res.json(employee);
});

app.put('/api/employees/:id', authenticateToken, authorizeRole('owner', 'manager'), (req, res) => {
    const employee = database.users.find(u => u.id === req.params.id);
    if (!employee) {
        return res.status(404).json({ error: 'Funcionário não encontrado' });
    }

    Object.assign(employee, req.body);
    saveDatabase();
    res.json(employee);
});

app.put('/api/employees/:id/role', authenticateToken, authorizeRole('owner'), (req, res) => {
    const { role } = req.body;
    const employee = database.users.find(u => u.id === req.params.id);

    if (!employee) {
        return res.status(404).json({ error: 'Funcionário não encontrado' });
    }

    employee.role = role;
    saveDatabase();
    res.json(employee);
});

app.delete('/api/employees/:id', authenticateToken, authorizeRole('owner'), (req, res) => {
    const employee = database.users.find(u => u.id === req.params.id);
    if (!employee) {
        return res.status(404).json({ error: 'Funcionário não encontrado' });
    }

    employee.active = false;
    saveDatabase();
    res.json({ message: 'Funcionário demitido com sucesso' });
});

// ===== BATE-PONTO =====

app.post('/api/timeclock', authenticateToken, (req, res) => {
    const { type } = req.body;

    if (!['entry', 'exit'].includes(type)) {
        return res.status(400).json({ error: 'Tipo de registro inválido' });
    }

    const entry = {
        id: `clock-${Date.now()}`,
        employeeId: req.user.id,
        type,
        timestamp: new Date().toISOString(),
        date: new Date().toISOString().split('T')[0]
    };

    database.timeclock.push(entry);
    saveDatabase();

    res.status(201).json(entry);
});

app.get('/api/timeclock', authenticateToken, (req, res) => {
    const { date } = req.query;
    let records = database.timeclock.filter(r => r.employeeId === req.user.id);

    if (date) {
        records = records.filter(r => r.date === date);
    }

    records.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    res.json(records);
});

app.get('/api/timeclock/:employeeId', authenticateToken, authorizeRole('owner', 'manager'), (req, res) => {
    const { date } = req.query;
    let records = database.timeclock.filter(r => r.employeeId === req.params.employeeId);

    if (date) {
        records = records.filter(r => r.date === date);
    }

    records.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    res.json(records);
});

// ===== RELATÓRIOS =====

app.get('/api/reports/sales', authenticateToken, authorizeRole('owner', 'manager'), (req, res) => {
    const { startDate, endDate } = req.query;
    let orders = database.orders;

    if (startDate) {
        orders = orders.filter(o => new Date(o.createdAt) >= new Date(startDate));
    }

    if (endDate) {
        orders = orders.filter(o => new Date(o.createdAt) <= new Date(endDate));
    }

    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const averageOrder = orders.length > 0 ? totalRevenue / orders.length : 0;

    res.json({
        totalOrders: orders.length,
        totalRevenue,
        averageOrder,
        orders
    });
});

app.get('/api/reports/employee', authenticateToken, authorizeRole('owner', 'manager'), (req, res) => {
    const { employeeId, startDate, endDate } = req.query;
    let records = database.timeclock.filter(r => r.employeeId === employeeId);

    if (startDate) {
        records = records.filter(r => r.date >= startDate);
    }

    if (endDate) {
        records = records.filter(r => r.date <= endDate);
    }

    let totalHours = 0;
    for (let i = 0; i < records.length - 1; i += 2) {
        if (records[i].type === 'entry' && records[i + 1] && records[i + 1].type === 'exit') {
            const entry = new Date(records[i].timestamp);
            const exit = new Date(records[i + 1].timestamp);
            totalHours += (exit - entry) / (1000 * 60 * 60);
        }
    }

    res.json({
        employeeId,
        totalHours: totalHours.toFixed(2),
        records
    });
});

// ===== CONFIGURAÇÕES =====

app.get('/api/settings', (req, res) => {
    res.json(database.settings);
});

app.put('/api/settings', authenticateToken, authorizeRole('owner'), (req, res) => {
    database.settings = { ...database.settings, ...req.body };
    saveDatabase();
    res.json(database.settings);
});

// ===== SALVAR BANCO DE DADOS =====

app.post('/api/db/save', (req, res) => {
    database = req.body;
    saveDatabase();
    res.json({ message: 'Banco de dados salvo com sucesso' });
});

// Carrega banco de dados ao iniciar
loadDatabase();

// Inicia servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
