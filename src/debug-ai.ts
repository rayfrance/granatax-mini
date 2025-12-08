import dotenv from "dotenv";
dotenv.config();

async function checkModels() {
    const key = process.env.GEMINI_API_KEY;
    console.log(`🔑 Testando chave iniciando em: ${key?.substring(0, 5)}...`);

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`
        );
        
        const data = await response.json();
        
        if (data.error) {
            console.error("❌ ERRO DA API:", data.error.message);
        } else {
            console.log("✅ MODELOS DISPONÍVEIS PARA VOCÊ:");
            // Filtra apenas os que geram conteúdo (chat)
            const models = (data.models || [])
                .filter((m: any) => m.supportedGenerationMethods.includes("generateContent"))
                .map((m: any) => m.name.replace("models/", ""));
                
            console.log(models);
        }
    } catch (error) {
        console.error("❌ Erro de conexão:", error);
    }
}

checkModels();