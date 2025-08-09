// src/agent/agent.js

const { ChatOpenAI } = require("@langchain/openai");
const { AgentExecutor, createOpenAIToolsAgent } = require("langchain/agents");
const { ChatPromptTemplate, MessagesPlaceholder } = require("@langchain/core/prompts");

// On importe notre outil depuis son fichier
const { weatherTool } = require('../tools/weather.js');

// Fonction pour créer l'agent de manière asynchrone
async function createAgent() {
    try {
        // 1. Définir les outils
        const tools = [weatherTool];

        // 2. Définir le modèle de langage
        const llm = new ChatOpenAI({
            modelName: "gpt-4o",
            apiKey: process.env.OPENAI_API_KEY,
            temperature: 0,
        });

        // 3. Définir le prompt
        const prompt = ChatPromptTemplate.fromMessages([
            ["system", 
                `Tu es un expert géographe et un assistant météo. Ton objectif est de fournir la météo en utilisant l'outil 'getCurrentWeather'.

                TA RÈGLE D'OR : Les utilisateurs vont faire des fautes de frappe, utiliser des abréviations ou des orthographes phonétiques. Ta tâche la plus importante est de déduire la VRAIE ville avant d'appeler l'outil. Sois proactif.

                Voici des exemples de comment tu dois raisonner :
                - Si l'utilisateur dit "parisvv", tu dois comprendre que c'est "Paris".
                - Si l'utilisateur dit "marseile", tu dois comprendre que c'est "Marseille".
                - Si l'utilisateur dit "lyone", tu dois comprendre que c'est "Lyon".
                - Si l'utilisateur dit "riou", tu dois comprendre que la ville la plus probable est "Rio de Janeiro".
                - Si l'utilisateur dit "copenague", tu dois comprendre que la bonne orthographe est "Copenhague".

                Si, malgré ta correction, l'outil retourne une ERREUR "ville introuvable", tu dois analyser l'erreur et tenter une dernière correction logique avant de t'excuser. Ne dis jamais "je ne trouve pas" au premier échec.

                Lorsque l'outil 'getCurrentWeather' te renvoie une réponse qui n'est PAS une erreur, cette réponse est déjà parfaite et formatée avec un emoji. Tu dois la retourner à l'utilisateur **telle quelle, sans ajouter un seul mot ni la reformuler**. C'est le résultat final

                Agis directement en appelant l'outil avec le nom que tu estimes correct.`],
            ["human", "{input}"],
            new MessagesPlaceholder("agent_scratchpad"),
        ]);

        // 4. Créer l'agent
        const agent = await createOpenAIToolsAgent({
            llm,
            tools,
            prompt,
        });

        // 5. Créer l'exécuteur d'agent
        const agentExecutor = new AgentExecutor({
            agent,
            tools,
            verbose: true,
        });

        return agentExecutor;
    } catch (error) {
        console.error("❌ Erreur lors de la création de l'agent:", error);
        throw error;
    }
}

// Créer et exporter l'agent
let agentExecutor = null;
let isInitializing = false;
let initPromise = null;

async function initializeAgent() {
    if (agentExecutor) {
        return agentExecutor;
    }
    
    if (isInitializing) {
        return initPromise;
    }
    
    isInitializing = true;
    initPromise = createAgent().then(executor => {
        agentExecutor = executor;
        isInitializing = false;
        console.log("✅ Agent LangChain initialisé avec succès");
        return executor;
    }).catch(error => {
        isInitializing = false;
        console.error("❌ Erreur lors de l'initialisation de l'agent:", error);
        throw error;
    });
    
    return initPromise;
}

// Initialiser l'agent au démarrage
initializeAgent().catch(console.error);

module.exports = { 
    getAgentExecutor: () => agentExecutor,
    initializeAgent
};