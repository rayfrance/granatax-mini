import { GoogleGenerativeAI } from "@google/generative-ai";
import Transaction from "../models/Transaction";
import dotenv from "dotenv";

dotenv.config();

// Inicializa o Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export const AIService = {
  generateInsight: async (userId?: string) => { // userId opcional para compatibilidade
    try {
      // Filtra pelo usuário se o ID for passado
      const filter = userId ? { userId } : {};
      
      const transactions = await Transaction.find(filter).sort({ date: -1 }).limit(5)

      if (transactions.length < 5) {
        return "Ainda não há transações suficientes para gerar uma análise.";
      }

      // 2. Transforma os dados em texto para a IA ler
      const dataSummary = transactions.map(t => 
        `- ${t.type} de ${t.quantity} ações de ${t.ticker} a R$ ${t.price}`
      ).join("\n");

      // 3. Monta o Prompt (o pedido para a IA)
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });
      
      const prompt = `
        Aja como um consultor financeiro sênior da Grana Capital.
        Analise as seguintes transações recentes de um cliente:
        ${dataSummary}

        Com base nisso, gere um insight curto (máximo 2 frases) sobre o perfil de risco dele ou um alerta sobre imposto de renda (ex: lucro em day trade ou isenção de 20k).
        Fale diretamente com o investidor.
      `;

      // 4. Envia para o Google e aguarda a resposta
      const result = await model.generateContent(prompt);
      const response = await result.response;
      
      return response.text();
      
    } catch (error) {
      console.error("Erro na IA:", error);
      return "O oráculo financeiro está indisponível no momento.";
    }
  }
};