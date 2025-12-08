import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { specs } from './swaggerConfig';
import Transaction from './models/Transaction';
import User from './models/User';
import { calculateTaxAsync } from './services/TaxService';
import { AuthService } from './services/AuthService';
import { authMiddleware } from './middlewares/authMiddleware';
import { PortfolioService } from './services/PortfolioService';
import { AIService } from './services/AIService';

const app = express();
app.use(express.json());
app.use(cors());

// --- CONFIGURAÇÃO DO SWAGGER ---
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// ----------------------------------------------------------------
// --- DEFINIÇÕES DE COMPONENTES/SCHEMAS (YAML CORRIGIDO) ---
// ----------------------------------------------------------------

/**
 * @swagger
 * components:
 *   schemas:
 *     Order:
 *       type: object
 *       required:
 *         - ticker
 *         - type
 *         - quantity
 *         - price
 *       properties:
 *         ticker:
 *           type: string
 *           description: O código da ação (ex PETR4)
 *         type:
 *           type: string
 *           enum: [BUY, SELL]
 *           description: Tipo de operação
 *         quantity:
 *           type: number
 *           description: Quantidade de ações
 *         price:
 *           type: number
 *           description: Preço unitário
 *       example:
 *         ticker: VALE3
 *         type: SELL
 *         quantity: 100
 *         price: 65.50
 *     Credentials:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           description: Endereço de e-mail do usuário
 *         password:
 *           type: string
 *           format: password
 *           description: Senha do usuário
 */


// --- ROTAS DE AUTENTICAÇÃO (PÚBLICAS) ---

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Cria um novo usuário
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Credentials'
 *     responses:
 *       201:
 *         description: Usuário criado com sucesso
 *       400:
 *         description: Usuário já existe
 */
app.post('/auth/register', async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (await User.findOne({ email })) 
            return res.status(400).json({ error: "Usuário já existe" });
        const user = await User.create({
            email,
            passwordHash: AuthService.hashPassword(password)
        });
        return res.status(201).json({ id: user._id, email: user.email });
    } catch (error) {
        return res.status(500).json({ error: "Erro ao registrar" });
    }
});

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Faz login e retorna o Token JWT
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Credentials'
 *     responses:
 *       200:
 *         description: Login bem-sucedido, retorna o token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *       401:
 *         description: Usuário ou senha inválidos
 */
app.post('/auth/login', async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        // Lógica comentada para demonstração da documentação
        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ error: "Usuário ou senha inválidos" });
        if (!AuthService.comparePassword(password, user.passwordHash))
            return res.status(401).json({ error: "Usuário ou senha inválidos" });
        const token = AuthService.generateToken(user._id.toString());
        return res.json({ token });

    } catch (error) {
        return res.status(500).json({ error: "Erro ao logar" });
    }
});

// --- ROTA DE SEED (LIMPEZA) ---
/**
 * @swagger
 * /api/clean:
 *   post:
 *     summary: 🔥 RESETA o banco de dados (Cuidado!)
 *     tags: [DevTools]
 *     responses:
 *       200:
 *         description: Banco de transações limpo.
 *       403:
 *         description: Proibido em produção.
 *       500:
 *         description: Erro ao resetar o banco.
 */
app.post('/api/clean', async (req, res) => {
    if (process.env.NODE_ENV === 'production') {
        return res.status(403).json({ error: "Proibido em produção!" });
    }
    try {
        await Transaction.deleteMany({});
        return res.json({ message: "Banco de transações limpo com sucesso!" });
    } catch (error) {
        return res.status(500).json({ error: "Erro ao resetar." });
    }
});

// --- ROTA DE SEED (LIMPEZA E MOCK DE USUÁRIOS) ---
/**
 * @swagger
 * /api/seed:
 *   post:
 *     summary: 🔥 RESETA e cria cenários complexos (6+ tx por user)
 *     tags: [DevTools]
 */
app.post('/api/seed', async (req, res) => {
    if (process.env.NODE_ENV === 'production') {
        return res.status(403).json({ error: "Proibido em produção!" });
    }
    
    try {
        await User.deleteMany({});
        await Transaction.deleteMany({});

        // --- USUÁRIO 1: TRADER ARROJADO ---
        const trader = await User.create({
            email: "trader@grana.com",
            passwordHash: AuthService.hashPassword("123456")
        });

        await Transaction.insertMany([
            // 1. Compra Inicial PETR4
            { userId: trader._id, ticker: "PETR4", type: "BUY", quantity: 1000, price: 30.00, date: new Date('2024-01-01') },
            // 2. Aumenta posição (muda preço médio)
            { userId: trader._id, ticker: "PETR4", type: "BUY", quantity: 500, price: 32.00, date: new Date('2024-01-02') },
            // 3. Venda Parcial (Realiza lucro)
            { userId: trader._id, ticker: "PETR4", type: "SELL", quantity: 1000, price: 35.00, date: new Date('2024-01-05') },
            // 4. Day Trade em Índice (Entra e Sai)
            { userId: trader._id, ticker: "WINZ24", type: "BUY", quantity: 10, price: 115000, date: new Date() },
            { userId: trader._id, ticker: "WINZ24", type: "SELL", quantity: 10, price: 116000, date: new Date() },
            // 5. Compra de Dólar (Câmbio)
            { userId: trader._id, ticker: "USDT", type: "BUY", quantity: 500, price: 5.10, date: new Date() },
            // 6. Prejuízo em Varejo (MGLU3)
            { userId: trader._id, ticker: "MGLU3", type: "BUY", quantity: 2000, price: 10.00, date: new Date('2023-01-01') },
            { userId: trader._id, ticker: "MGLU3", type: "SELL", quantity: 2000, price: 2.00, date: new Date() }
        ]);

        // --- USUÁRIO 2: HOLDER CONSERVADOR ---
        const holder = await User.create({
            email: "holder@grana.com",
            passwordHash: AuthService.hashPassword("123456")
        });

        await Transaction.insertMany([
            // 1. Aportes mensais em WEGE3
            { userId: holder._id, ticker: "WEGE3", type: "BUY", quantity: 100, price: 35.00, date: new Date('2024-01-10') },
            { userId: holder._id, ticker: "WEGE3", type: "BUY", quantity: 100, price: 36.50, date: new Date('2024-02-10') },
            { userId: holder._id, ticker: "WEGE3", type: "BUY", quantity: 100, price: 38.00, date: new Date('2024-03-10') },
            // 4. Diversificação em Bancos
            { userId: holder._id, ticker: "ITUB4", type: "BUY", quantity: 500, price: 30.00, date: new Date('2024-01-15') },
            // 5. Fundo Imobiliário (FII)
            { userId: holder._id, ticker: "HGLG11", type: "BUY", quantity: 50, price: 160.00, date: new Date('2024-02-20') },
            // 6. Venda Grande de VALE3 (Gerar DARF de teste)
            { userId: holder._id, ticker: "VALE3", type: "BUY", quantity: 1000, price: 60.00, date: new Date('2023-12-01') },
            { userId: holder._id, ticker: "VALE3", type: "SELL", quantity: 600, price: 80.00, date: new Date() } // Venda > 20k
        ]);

        return res.json({ 
            message: "✅ Seed Completo (Modo Avançado)",
            details: "Cenários de Day Trade, Preço Médio variável e Vendas com lucro criados."
        });

    } catch (error) {
        return res.status(500).json({ error: "Erro ao rodar seed." });
    }
});
// --- ROTAS PROTEGIDAS (Carteira do Usuário) ---
// Note: authMiddleware deve injetar o userId no (req as any).userId

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Adiciona ordem na carteira do usuário logado
 *     tags: [Ordens]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Order'
 *     responses:
 *       201:
 *         description: Ordem adicionada.
 *       401:
 *         description: Não autorizado.
 */
app.post('/api/orders', authMiddleware, async (req: Request, res: Response) => {
    try {
        const { ticker, type, quantity, price } = req.body;
        const transaction = await Transaction.create({ userId: (req as any).userId, ticker, type, quantity, price });
        calculateTaxAsync(transaction);
        return res.status(201).json({ message: "Ordem adicionada à sua carteira.", id: transaction._id });
    } catch (error) {
        return res.status(500).json({ error: "Erro interno." });
    }
});

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Lista todas as ordens do usuário logado
 *     tags: [Ordens]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de ordens retornada.
 *       401:
 *         description: Não autorizado.
 */
app.get('/api/orders', authMiddleware, async (req: Request, res: Response) => {
    try {
        const myOrders = await Transaction.find({ userId: (req as any).userId });
        return res.json(myOrders);
    } catch (error) {
        return res.status(500).json({ error: "Erro ao buscar ordens." });
    }
});

/**
 * @swagger
 * /api/portfolio:
 *   get:
 *     summary: Vê o resumo da carteira (Preço Médio e Qtd)
 *     tags: [Portfólio]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Resumo do portfólio retornado.
 *       401:
 *         description: Não autorizado.
 */
app.get('/api/portfolio', authMiddleware, async (req: Request, res: Response) => {
    try {
        const portfolio = await PortfolioService.getPortfolio((req as any).userId);
        return res.json(portfolio);
    } catch (error) {
        return res.status(500).json({ error: "Erro ao calcular portfólio." });
    }
});

/**
 * @swagger
 * /api/ai-insight:
 *   get:
 *     summary: Insight da IA sobre A SUA carteira
 *     tags: [Inteligência Artificial]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Insight gerado.
 *       401:
 *         description: Não autorizado.
 */
app.get('/api/ai-insight', authMiddleware, async (req: Request, res: Response) => {
    try {
        const insight = await AIService.generateInsight((req as any).userId);
        res.json({ insight });
    } catch (error) {
        res.status(500).json({ error: "Erro na IA" });
    }   
});


// --- CONEXÃO COM BANCO E INICIALIZAÇÃO DO SERVIDOR ---

async function connectToDatabaseAndStartServer() {
    try {
        await mongoose.connect('mongodb://localhost:27017/granatax');
        console.log('📦 MongoDB Conectado!');
        console.log('📄 Swagger rodando em: http://localhost:3000/api-docs');
        const PORT = 3000;
        app.listen(PORT, () => console.log(`🚀 Server rodando na porta ${PORT}`));

    } catch (err) {
        console.error('Erro ao conectar no Mongo:', err);
        process.exit(1);
    }
}

connectToDatabaseAndStartServer();
// 