// Doit être la toute première ligne pour que toutes les variables soient disponibles partout
require('dotenv').config();

const express = require('express');
const { bot } = require('./src/config/bot.js');
const { getAgentExecutor, initializeAgent } = require('./src/agent/agent.js');

// La logique du bot reste ici, mais elle utilise les modules importés
bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const userInput = msg.text;

    if (!userInput) return;

    console.log(`[${chatId}] Message reçu: "${userInput}"`);
    bot.sendChatAction(chatId, 'typing');

    try {
        let agentExecutor = getAgentExecutor();
        if (!agentExecutor) {
            console.log("Agent non initialisé, tentative d'initialisation...");
            agentExecutor = await initializeAgent();
        }
        
        const result = await agentExecutor.invoke({ input: userInput });
        bot.sendMessage(chatId, result.output);
        console.log(`[${chatId}] Réponse envoyée: "${result.output}"`);
    } catch (error) {
        console.error("Erreur détaillée de l'exécuteur d'agent:", error);
        console.error("Stack trace:", error.stack);
        bot.sendMessage(chatId, "Désolé, une erreur est survenue lors du traitement de votre demande.");
    }
});

// La partie serveur Express est gérée ici, uniquement si on est en production
if (process.env.NODE_ENV === 'production') {
    const app = express();
    const port = process.env.PORT || 3000;
    
    app.use(express.json());
    
    // Le endpoint du webhook
    app.post(`/bot${process.env.TELEGRAM_BOT_TOKEN}`, (req, res) => {
        bot.processUpdate(req.body);
        res.sendStatus(200);
    });

    app.all(/.*/, (req, res) => {
        return res.status(404).json({ message: "Not found" });
    });
    
    app.listen(port, () => {
        console.log(`🚀 Serveur Express écoutant sur le port ${port}`);
    });
}

console.log("✅ Application bot entièrement initialisée.");