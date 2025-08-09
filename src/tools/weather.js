const axios = require('axios');
const { DynamicTool } = require("@langchain/core/tools");

// Dictionnaire pour mapper les conditions météo à des emojis
const weatherEmojis = {
    'Clear': '☀️',
    'Clouds': '☁️',
    'Rain': '🌧️',
    'Drizzle': '🌦️',
    'Thunderstorm': '⛈️',
    'Snow': '❄️',
    'Mist': '🌫️'
};

const weatherTool = new DynamicTool({
    name: "getCurrentWeather",
    description: "Obtient la météo actuelle pour une ville donnée. Idéal pour répondre à des questions sur la température ou le temps qu'il fait.",
    func: async (city) => {
        console.log(`TOOL CALLED: Météo pour ${city}`);
        const weatherApiKey = process.env.OPENWEATHERMAP_API_KEY;
        const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${weatherApiKey}&units=metric&lang=fr`;
        try {
            const response = await axios.get(apiUrl);
            const data = response.data;

            // Extraction des informations utiles
            const cityName = data.name;
            const temperature = data.main.temp;
            const weatherDescription = data.weather[0].description;
            const weatherMain = data.weather[0].main;
            const emoji = weatherEmojis[weatherMain] || '🌍'; // Emoji par défaut si la condition n'est pas trouvée
            console.log(`Météo pour ${cityName}: ${temperature}°C, ${weatherDescription} (${weatherMain}) - Emoji: ${emoji}`);
            return `${emoji} À ${cityName}, il fait ${Math.round(temperature)}°C avec un ciel ${weatherDescription}.`;
            
        } catch (error) {
            if (error.response && error.response.status === 404) {
                console.log(`TOOL INFO: Ville "${city}" non trouvée. Retour d'une instruction de correction.`);
                // C'est l'instruction cruciale pour la boucle d'auto-correction
                return `ERREUR: La ville "${city}" est introuvable. Propose une correction orthographique et réessaye d'appeler l'outil avec le nom corrigé.`;
            } else {
                console.error("TOOL ERROR: Erreur API météo inattendue:", error.message);
                return `ERREUR: Une erreur technique s'est produite avec le service météo.`;
            }
        }
    },
});

// On exporte notre outil pour que d'autres fichiers puissent l'utiliser
module.exports = { weatherTool };