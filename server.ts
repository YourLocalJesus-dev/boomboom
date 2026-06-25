import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Google GenAI if the key is available
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
} else {
  console.warn('GEMINI_API_KEY is not defined. AI scans will fall back to local procedures.');
}

// Ship AI scanner API route
app.post('/api/scan', async (req, res) => {
  const { planetName, size, weather, proximity, colorMode } = req.body;

  if (!ai) {
    // Fallback response if API key is missing
    return res.json({
      planetName,
      atmosphere: `Dense carbon-haze with local ${colorMode} ionized currents. Weather index: ${weather}.`,
      surface: `Silicate mantle with a radius multiplier of ${size}x. Scan indicates cold rocky crust with geothermal fissures.`,
      gravity: `${(parseFloat(size) * 0.9).toFixed(2)}G (Earth = 1.0G)`,
      habitability: weather > 3 ? 'EXTREMELY HAZARDOUS' : 'NEEDS SUIT/ATMOSPHERE FILTER',
      anomalies: 'High electromagnetic noise. Direct surface survey recommended.',
      log: `[LOCAL LOG CORE DATA] Ship scanners approaching ${planetName} at proximity of ${proximity}u. Planet hue displays a signature of ${colorMode}. Ship AI is operating in local diagnostic mode. Connect Gemini API to unlock deep neural scanning.`
    });
  }

  try {
    const prompt = `
      You are the Ship's AI Computer on the exploration starship 'S.S. Antigravity'.
      Generate a deep, immersive space scanner report for the planetary body we are currently orbiting:
      - Planet Name: ${planetName}
      - Custom Scanned Size: ${size}x normal radius
      - Scanned Weather Storm Intensity: ${weather}/5
      - Ship Proximity: ${Math.abs(proximity)} astronomical units
      - Atmospheric Dominant Color Hue: ${colorMode}
      
      Respond STRICTLY in JSON format with the following keys. Do not put markdown blocks like \`\`\`json around it, just pure JSON string:
      {
        "atmosphere": "Detailed scientific description of the atmosphere based on the hue and weather intensity",
        "surface": "Detailed description of the surface conditions, thermal levels, and landscape morphology",
        "gravity": "Estimated gravity based on size in Gs (e.g. 1.25 G)",
        "habitability": "A single classification phrase like 'TEMPERATE / HUMAN COMPATIBLE' or 'CORROSIVE THERMAL HELL'",
        "anomalies": "A mysterious, interesting scientific anomaly detected by the long-range sub-space array",
        "log": "A brief, poetic, yet scientific 2-sentence log entry from the AI perspective observing the planet from orbit."
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        systemInstruction: "You are a professional, sleek science officer computer AI. Your logs are clinical but poetic, utilizing precise planetary terminology."
      }
    });

    const resultText = response.text || '';
    // Safely parse JSON
    try {
      const parsed = JSON.parse(resultText.trim());
      res.json(parsed);
    } catch (parseError) {
      // In case formatting fails slightly
      res.json({
        planetName,
        atmosphere: `Rich in ${colorMode} gaseous elements. Local atmospheric storm activity is highly volatile.`,
        surface: `Basaltic surface with visible tectonic expansion estimated at ${size}x scale.`,
        gravity: `${(parseFloat(size) * 1.1).toFixed(1)} G`,
        habitability: weather > 3.5 ? 'CRITICAL INSTABILITY' : 'MODERATE RESTRICTION',
        anomalies: 'Quantum flux detected in lower troposphere.',
        log: `Observing ${planetName} at distance ${proximity}u. The planet's structural scan completes with a core mass rating of ${size}.`
      });
    }
  } catch (error: any) {
    console.error('Gemini scanning error:', error);
    res.status(500).json({ error: 'Sensor array feedback error. Scanner overload.' });
  }
});

// Configure Vite middleware in development or serve static build in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Spaceship Server offline/online bridge established on http://localhost:${PORT}`);
  });
}

startServer();
