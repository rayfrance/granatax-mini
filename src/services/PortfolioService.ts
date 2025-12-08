import Transaction from "../models/Transaction";

export const PortfolioService = {
    getPortfolio: async (userId: string) => {
        const transactions = await Transaction.find({ userId });
        
        // Dicionário para agrupar: Chave = Ticker (ex: "PETR4")
        const portfolio: Record<string, { quantity: number, averagePrice: number }> = {};

        transactions.forEach(trade => {
            // Inicializa se não existir
            if (!portfolio[trade.ticker]) {
                portfolio[trade.ticker] = { quantity: 0, averagePrice: 0 };
            }

            const position = portfolio[trade.ticker];

            if (trade.type === 'BUY') {
                // Cálculo de Preço Médio (PM) Ponderado
                // Fórmula: ((QtdAtual * PM_Atual) + (QtdNova * PreçoNovo)) / (QtdTotal)
                const currentTotalValue = position.quantity * position.averagePrice;
                const newPurchaseValue = trade.quantity * trade.price;
                const newQuantity = position.quantity + trade.quantity;

                if (newQuantity > 0) {
                    position.averagePrice = (currentTotalValue + newPurchaseValue) / newQuantity;
                }
                position.quantity = newQuantity;

            } else if (trade.type === 'SELL') {
                // Venda só reduz quantidade, NÃO muda o Preço Médio
                position.quantity -= trade.quantity;
            }
        });

        // Transforma o Dicionário em Lista e remove saldos zerados ou negativos
        const result = Object.entries(portfolio)
            .filter(([_, data]) => data.quantity > 0.00001) // Margem de erro para float
            .map(([ticker, data]) => ({
                ticker,
                quantity: data.quantity,
                averagePrice: parseFloat(data.averagePrice.toFixed(2)),
                totalValue: parseFloat((data.quantity * data.averagePrice).toFixed(2))
            }));

        return result;
    }
};