# GranaTax Mini (Study Case)

MVP de uma API de Gestão de Investimentos e Cálculo de Imposto de Renda, desenvolvido como estudo de caso para arquiteturas FinTech modernas.

## 🚀 Tecnologias

- **Backend:** Node.js, TypeScript, Express
- **Database:** MongoDB (via Docker)
- **AI Integration:** Google Gemini 2.5 Pro (via Google Generative AI SDK)
- **Docs:** Swagger/OpenAPI
- **Architecture:** Multi-Tenant, Service-Oriented

## ⚡ Funcionalidades

- **Gestão de Carteira:** Compra e venda de ativos com vínculo por usuário (Multi-tenant).
- **Cálculo de Portfólio:** Lógica de Preço Médio ponderado em tempo real.
- **AI Insights:** Análise inteligente de carteira usando LLM (Gemini) para detectar:
  - Operações de Day Trade (Alíquota 20%).
  - Vendas acima de R$ 20k (Alerta de DARF).
- **Seed Inteligente:** Ferramenta de dev para popular o banco com cenários complexos de teste.

## 🛠️ Como Rodar

1. **Clone o repositório**
2. **Instale as dependências:**
   ```bash
   npm install
   ```
3. **Configure as variáveis de ambiente:**

- Copie o .env.example para .env e adicione sua chave do Gemini.

4. **Suba o Banco de Dados (Docker):**
   ```bash
   docker run --name mongodb-grana -d -p 27017:27017 mongo
   ```
5. **Rode o projeto:**
   ```bash
   npm run dev
   ```
6. **Acesse a Documentação:**

- http://localhost:3000/api-docs
