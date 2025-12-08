import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'segredo-super-secreto-da-grana-capital';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) return res.status(401).json({ error: "Token não fornecido." });

    const [, token] = authHeader.split(' ');

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        
        // Salvamos o ID para usar nos Controllers
        (req as any).userId = decoded.id; 

        return next();
    } catch (error) {
        return res.status(401).json({ error: "Token inválido." });
    }
};