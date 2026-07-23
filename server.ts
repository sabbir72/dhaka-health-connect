import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Shared Gemini AI instance
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // Health API
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // AI Medical Helper & Generic Advisor API
  app.post('/api/gemini/advisor', async (req, res) => {
    try {
      const { prompt, context } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.status(500).json({
          error: 'Gemini API key is not configured.',
          answer: 'AI guidance is unavailable without API Key. Please consult a licensed doctor or pharmacist.',
        });
      }

      const systemInstruction = `You are "Dhaka Health AI Assistant", an empathetic, licensed medical advisor for district healthcare in Bangladesh (e.g. Dhaka district). 
      Provide clear, supportive, and safety-conscious guidance in simple English and Bengali (where helpful).
      For medicine questions, mention generic names, common uses, precautions, and stress that patients should follow a registered doctor's prescription.
      For nurse care inquiries, suggest appropriate nurse care services (e.g., Catheter Care, Saline Push, Dressing, BP/Sugar Monitoring).
      Always include a brief medical disclaimer.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: context ? `Context: ${context}\nUser Question: ${prompt}` : prompt,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ answer: response.text || 'No response generated.' });
    } catch (err: any) {
      console.error('Gemini Advisor Error:', err);
      res.status(500).json({ error: err.message || 'Error processing AI query' });
    }
  });

  // Prescription OCR Analysis API
  app.post('/api/gemini/analyze-prescription', async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.status(500).json({ error: 'Gemini API key not configured' });
      }

      if (!imageBase64) {
        return res.status(400).json({ error: 'Prescription image is required' });
      }

      const promptText = `Analyze this doctor prescription image for district healthcare patient ordering.
      Extract:
      1. Doctor Name (if visible)
      2. Patient Name / Date
      3. List of medicines prescribed (Brand Name, Generic Name if identifiable, Dosage, Duration, Quantity)
      4. Any special instructions.
      
      Respond in clear structured JSON format with fields: doctorName, date, medicines (array of { name, generic, dosage, qty }), notes.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          {
            inlineData: {
              data: imageBase64.replace(/^data:image\/\w+;base64,/, ''),
              mimeType: mimeType || 'image/png',
            },
          },
          { text: promptText },
        ],
      });

      res.json({ result: response.text });
    } catch (err: any) {
      console.error('Prescription OCR Error:', err);
      res.status(500).json({ error: err.message || 'Error analyzing prescription image' });
    }
  });

  // Vite Middleware for development mode
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dhaka Health Connect Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
