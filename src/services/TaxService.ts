// Simula o processamento em background (como se fosse Pub/Sub)
export const calculateTaxAsync = async (transaction: any) => {
    console.log(`[WORKER] ⚙️ Iniciando cálculo de IR para ${transaction.ticker}...`);
    
    // Simulamos um delay de 3 segundos (como se fosse uma fila processando)
    setTimeout(() => {
        if (transaction.type === 'SELL') {
            const totalOperation = transaction.price * transaction.quantity;
            
            // Lógica fictícia: 10% de lucro sobre o total
            const estimatedProfit = totalOperation * 0.10; 
            // 15% de imposto sobre o lucro (Swing Trade)
            const tax = estimatedProfit * 0.15; 

            console.log(`✅ [SUCESSO] Venda de ${transaction.ticker} processada.`);
            console.log(`   💰 Valor da Venda: R$ ${totalOperation}`);
            console.log(`   🦁 DARF Estimada: R$ ${tax.toFixed(2)}`);
        } else {
            console.log(`ℹ️ [COMPRA] ${transaction.ticker} registrada para preço médio.`);
        }
    }, 3000); 
};