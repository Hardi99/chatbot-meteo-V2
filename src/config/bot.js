// src/config/bot.js
const TelegramBot = require('node-telegram-bot-api');

const token = process.env.TELEGRAM_BOT_TOKEN;
const isProduction = process.env.NODE_ENV === 'production';

// Crée juste l'instance du bot, sans la logique webhook pour l'instant
const bot = new TelegramBot(token, { polling: !isProduction });

if (isProduction) {
    const url = process.env.PUBLIC_URL;
    if (!url) { throw new Error("ERREUR : La variable d'environnement PUBLIC_URL est manquante !"); }
    bot.setWebHook(`${url}/bot${token}`);
    console.log(`🤖 Webhook configuré pour l'URL : ${url}`);
} else {
    console.log('🤖 Bot démarré en mode Polling...');
}

module.exports = { bot };