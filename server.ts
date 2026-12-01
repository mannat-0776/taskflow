import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import "dotenv/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "64kb" }));

  // Low-latency natural-language task parser using gemini-3.1-flash-lite
  app.post("/api/tasks/quick-parse", async (req, res) => {
    const input = typeof req.body?.input === "string" ? req.body.input.trim() : "";
    const todayDate =
      typeof req.body?.todayDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(req.body.todayDate)
        ? req.body.todayDate
        : new Date().toISOString().slice(0, 10);

    if (!input) {
      res.status(400).json({ error: "Please enter a task description to parse." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini API key is not configured. You can still add tasks manually.",
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: `Current local date: ${todayDate}\nUser task input: "${input}"`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          systemInstruction:
            "Extract a clean structured daily task from the user's short note. Keep title concise (under 80 chars) and actionable. Put extra context in description (or empty string if none). Choose category strictly from Personal, Study, or Work. Choose priority strictly from Low, Medium, or High (default Medium if unspecified). Set dueDate as YYYY-MM-DD relative to the provided Current local date if a date/timeframe is mentioned, otherwise empty string.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Concise task title" },
              description: { type: Type.STRING, description: "Optional task details" },
              category: {
                type: Type.STRING,
                enum: ["Personal", "Study", "Work"],
              },
              priority: {
                type: Type.STRING,
                enum: ["Low", "Medium", "High"],
              },
              dueDate: {
                type: Type.STRING,
                description: "YYYY-MM-DD date or empty string",
              },
            },
            required: ["title", "description", "category", "priority", "dueDate"],
          },
        },
      });

      const raw = (response.text ?? "{}").trim();
      const parsed = JSON.parse(raw) as {
        title?: string;
        description?: string;
        category?: string;
        priority?: string;
        dueDate?: string;
      };

      const title = typeof parsed.title === "string" && parsed.title.trim() ? parsed.title.trim() : input;
      const description = typeof parsed.description === "string" ? parsed.description.trim() : "";
      const category =
        parsed.category === "Personal" || parsed.category === "Study" || parsed.category === "Work"
          ? parsed.category
          : "Personal";
      const priority =
        parsed.priority === "Low" || parsed.priority === "Medium" || parsed.priority === "High"
          ? parsed.priority
          : "Medium";
      const dueDate =
        typeof parsed.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(parsed.dueDate)
          ? parsed.dueDate
          : "";

      res.json({ title, description, category, priority, dueDate });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to parse task.";
      res.status(502).json({ error: message });
    }
  });

  // Low-latency task note / step suggestion using gemini-3.1-flash-lite
  app.post("/api/tasks/suggest-notes", async (req, res) => {
    const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
    const category = typeof req.body?.category === "string" ? req.body.category.trim() : "Personal";

    if (!title) {
      res.status(400).json({ error: "Enter a task title first to generate quick notes." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini API key is not configured. Please enter notes manually.",
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: `Task: "${title}" (Category: ${category})`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          systemInstruction:
            "Write a brief, practical 2 to 3 bullet action checklist (plain text using '- ' bullets, under 220 characters total) to help complete this daily task. No intro or outro.",
        },
      });

      const notes = (response.text ?? "").trim();
      res.json({ notes });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to suggest notes.";
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TaskFlow server listening on http://localhost:${PORT}`);
  });
}

startServer();
