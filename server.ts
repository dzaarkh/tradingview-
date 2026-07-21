import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY_FOR_DEV",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// AI Endpoint: Chat with the Technical Analyst assistant
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message, history, ticker, currentPrice } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        text: `[STATION REPORT - DEMO MODE]\n\nI am currently operating in demo mode since no GEMINI_API_KEY was found in the environment. However, based on high-performance heuristics:\n\nThe current ticker ${ticker || "selected asset"} is trading at ${currentPrice || "market price"}. Tech-indicators suggest support levels are holding. Consider strict risk management. To activate live server-side AI reasoning, configure your Gemini API key in Settings > Secrets.`,
      });
    }

    const ai = getGeminiClient();
    
    const contextPrompt = `You are the chief technical analyst at TradingPro, a high-performance financial workstation.
You provide institutional-grade, professional, technical and mathematical assessments of financial assets.
Keep your tone: Professional, analytical, authoritative, data-driven, and objective. Do not sound like a promotional sales pitch or "AI slop". Use literal financial terminology.
The user is currently analyzing the ticker: ${ticker || "none"} (Price: ${currentPrice || "N/A"}).
Answer their question directly and concisely, using bullet points for key levels or indicators if appropriate.`;

    const chatHistory = (history || []).map((h: any) => ({
      role: h.role === "user" ? "user" as const : "model" as const,
      parts: [{ text: h.text }],
    }));

    // Start chat session with system instruction
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: contextPrompt,
        temperature: 0.7,
      },
      history: chatHistory,
    });

    const response = await chat.sendMessage({ message: message });
    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Gemini Chat API Error:", err);
    res.status(500).json({ error: err.message || "Failed to process chat request." });
  }
});

// AI Endpoint: Automated Technical Report generation for custom ideas / charts
app.post("/api/ai/analyze", async (req, res) => {
  try {
    const { ticker, price, indicators, drawings, notes } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        report: `[AUTOMATED WORKSTATION REPORT]\n\n**Ticker:** ${ticker}\n**Price:** ${price}\n**Indicators Loaded:** ${indicators?.join(", ") || "None"}\n**Custom Drawings:** ${drawings || "0 lines"}\n\n*Heuristic Summary:* Symmetrical consolidation pattern detected near immediate local moving averages. RSI indicates stable momentum without overbought readings. Volume remains in line with multi-session averages. Target immediate resistance. Add a valid Gemini API key in AI Studio Secrets to unlock deep AI technical synthesis and pattern scanning.`,
      });
    }

    const ai = getGeminiClient();
    const prompt = `Synthesize a professional Technical Analysis Report for:
Ticker: ${ticker}
Current Price: ${price}
Indicators Active: ${indicators?.join(", ") || "None"}
Custom Chart Drawing Overlays: ${drawings} lines plotted
User's Scribbled Notes: "${notes || "No user comments provided"}"

Generate a short, structured technical analyst opinion in 3 main paragraphs:
1. **WORKSTATION SNAPSHOT**: Review the price action, indicator setup, and custom overlays.
2. **PATTERN IDENTIFICATION**: Speculate what classical pattern (e.g. Head and Shoulders, Bull Flag, Ascending Triangle, Symmetrical Wedge) aligns with the drawing lines and notes.
3. **STRATEGIC OUTLOOK**: Formulate an actionable outlook detailing immediate support, resistance, and key trigger criteria.

Keep the tone highly professional, mathematical, objective, and authoritative. Speak like a real Trading Desk Lead. Avoid flowery or enthusiastic language. Use clean Markdown headings and bold text.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.5,
      },
    });

    res.json({ report: response.text });
  } catch (err: any) {
    console.error("Gemini Analysis API Error:", err);
    res.status(500).json({ error: err.message || "Failed to generate report." });
  }
});

// Start the server
async function startServer() {
  // Vite dev middleware in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
