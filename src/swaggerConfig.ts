import swaggerJsdoc from 'swagger-jsdoc';
import path from 'path';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'GranaTax API',
      version: '1.0.0',
      description: 'API de cálculo de imposto e gestão de ordens da Grana Capital (Mini)',
      contact: {
        name: 'Rayane France',
      },
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Insira o Token JWT (gerado no /auth/login) no formato: Bearer SEU_TOKEN_AQUI'
        }
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor Local',
      },
    ],
  },
  // AQUI ESTÁ A CORREÇÃO MÁGICA:
  // Usamos path.join para garantir que ele ache o arquivo index.ts 
  // não importa em que pasta você esteja rodando o comando.
  apis: [path.join(__dirname, 'index.ts')], 
};

export const specs = swaggerJsdoc(options);