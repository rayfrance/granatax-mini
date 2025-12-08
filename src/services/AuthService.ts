import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// SEGREDO DO TOKEN (Em produção, isso ficaria no arquivo .env)
const JWT_SECRET = 'segredo-super-secreto-da-grana-capital';

export const AuthService = {
    // 1. Criptografar senha
    hashPassword: (password: string) => {
        return bcrypt.hashSync(password, 8);
    },

    // 2. Verificar se a senha bate com a hash
    comparePassword: (password: string, hash: string) => {
        return bcrypt.compareSync(password, hash);
    },

    // 3. Gerar o Token 
    generateToken: (userId: string) => {
        // O token expira em 1 dia (24h)
        return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: '1d' });
    }
};