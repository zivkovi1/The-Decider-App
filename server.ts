import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI client lazily or safely
let ai: GoogleGenAI | null = null;
try {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
} catch (e) {
  console.error("Failed to initialize GoogleGenAI client:", e);
}

// Schemas for the model JSON output
const prosConsSchema = {
  type: Type.OBJECT,
  properties: {
    decision: { type: Type.STRING, description: "The original decision topic or question being evaluated" },
    summary: { type: Type.STRING, description: "A high-level executive summary of the evaluation" },
    verdict: { type: Type.STRING, description: "The final decision recommendation, acting as a clear, definitive tiebreaker (e.g., 'Relocate', 'Keep the gas car')" },
    verdictReason: { type: Type.STRING, description: "The clear, logical justification explaining why the verdict is recommended over the alternative" },
    confidenceScore: { type: Type.INTEGER, description: "Confidence score for the recommendation from 0 to 100" },
    pros: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "The name of the benefit" },
          description: { type: Type.STRING, description: "Detailed description of why this is a benefit and how it affects the user" },
          impact: { type: Type.INTEGER, description: "Score from 1 (minor benefit) to 5 (critical benefit)" }
        },
        required: ["title", "description", "impact"]
      },
      description: "List of positive aspects/reasons to do it"
    },
    cons: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "The name of the risk or downside" },
          description: { type: Type.STRING, description: "Detailed description of why this is a risk/downside and how it affects the user" },
          impact: { type: Type.INTEGER, description: "Score from 1 (minor risk) to 5 (severe risk/downside)" }
        },
        required: ["title", "description", "impact"]
      },
      description: "List of negative aspects/reasons to avoid doing it"
    }
  },
  required: ["decision", "summary", "verdict", "verdictReason", "confidenceScore", "pros", "cons"]
};

const comparisonSchema = {
  type: Type.OBJECT,
  properties: {
    topic: { type: Type.STRING, description: "The general decision topic" },
    optionA: { type: Type.STRING, description: "Name of Option A" },
    optionB: { type: Type.STRING, description: "Name of Option B" },
    verdict: { type: Type.STRING, description: "The clear, definitive choice recommended between Option A and Option B" },
    verdictReason: { type: Type.STRING, description: "A detailed, logical justification of why this option won the tiebreaker" },
    confidenceScore: { type: Type.INTEGER, description: "Confidence score for the recommendation from 0 to 100" },
    comparisonCriteria: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          criterion: { type: Type.STRING, description: "The dimension/category of comparison (e.g., 'Cost', 'Effort', 'Flexibility')" },
          description: { type: Type.STRING, description: "Short description of what this criterion means in this context" },
          optionA_value: { type: Type.STRING, description: "A text evaluation of how Option A fares" },
          optionA_rating: { type: Type.INTEGER, description: "Score from 1 (poor) to 5 (excellent) for Option A" },
          optionB_value: { type: Type.STRING, description: "A text evaluation of how Option B fares" },
          optionB_rating: { type: Type.INTEGER, description: "Score from 1 (poor) to 5 (excellent) for Option B" }
        },
        required: ["criterion", "description", "optionA_value", "optionA_rating", "optionB_value", "optionB_rating"]
      },
      description: "Array of dimensions used to compare the options"
    }
  },
  required: ["topic", "optionA", "optionB", "verdict", "verdictReason", "confidenceScore", "comparisonCriteria"]
};

const swotSchema = {
  type: Type.OBJECT,
  properties: {
    topic: { type: Type.STRING, description: "The topic or project analyzed" },
    summary: { type: Type.STRING, description: "A high-level executive summary of the SWOT findings" },
    verdict: { type: Type.STRING, description: "The clear strategic verdict (e.g., 'Go ahead', 'Postpone', 'Pivot' and action plan)" },
    verdictReason: { type: Type.STRING, description: "Why the strategic verdict makes sense based on the SWOT matrix" },
    confidenceScore: { type: Type.INTEGER, description: "Confidence score for the strategic direction from 0 to 100" },
    strengths: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Strength title" },
          description: { type: Type.STRING, description: "Detailed description of this internal advantage" },
          significance: { type: Type.INTEGER, description: "Score from 1 (minor) to 5 (major force)" }
        },
        required: ["title", "description", "significance"]
      },
      description: "Internal positive factors"
    },
    weaknesses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Weakness title" },
          description: { type: Type.STRING, description: "Detailed description of this internal disadvantage" },
          significance: { type: Type.INTEGER, description: "Score from 1 (minor) to 5 (major drag)" }
        },
        required: ["title", "description", "significance"]
      },
      description: "Internal negative factors"
    },
    opportunities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Opportunity title" },
          description: { type: Type.STRING, description: "Detailed description of this external positive factor" },
          significance: { type: Type.INTEGER, description: "Score from 1 (minor) to 5 (game-changer)" }
        },
        required: ["title", "description", "significance"]
      },
      description: "External positive trends or possibilities"
    },
    threats: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Threat title" },
          description: { type: Type.STRING, description: "Detailed description of this external obstacle or risk" },
          significance: { type: Type.INTEGER, description: "Score from 1 (minor) to 5 (severe risk)" }
        },
        required: ["title", "description", "significance"]
      },
      description: "External negative challenges or risks"
    }
  },
  required: ["topic", "summary", "verdict", "verdictReason", "confidenceScore", "strengths", "weaknesses", "opportunities", "threats"]
};

// API Endpoint for decision analysis
app.post("/api/analyze", async (req, res) => {
  const { mode, topic, optionA, optionB, customContext } = req.body;

  if (!topic || !topic.trim()) {
    return res.status(400).json({ error: "A decision topic or question is required." });
  }

  if (!ai) {
    // Attempt re-initialization if key was configured late
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });
    } else {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured. Please set the key in the Secrets panel in Settings."
      });
    }
  }

  try {
    let schemaToUse: any;
    let systemPrompt: string;
    let userPrompt: string;

    if (mode === 'pros-cons') {
      schemaToUse = prosConsSchema;
      systemPrompt = "You are an analytical, objective decision-making consultant. Your goal is to evaluate a decision by creating a highly balanced, insightful Pros and Cons list. Rate the impact of each item from 1 to 5. After evaluating, serve as a clear 'Tiebreaker' by making a final, decisive recommendation (the verdict) with detailed reasoning and a confidence score.";
      userPrompt = `Evaluate the following decision: "${topic}".\n\n`;
      if (customContext && customContext.trim()) {
        userPrompt += `Additional context and user priorities: "${customContext}".\n`;
      }
    } else if (mode === 'comparison') {
      const optA = optionA || "Option A";
      const optB = optionB || "Option B";
      schemaToUse = comparisonSchema;
      systemPrompt = "You are a master product and strategy comparison expert. Your job is to compare two distinct options across key criteria. Ensure you provide concrete assessments, score them objectively from 1 to 5, and resolve the conflict by picking an absolute, clear winner (the verdict) based on logical tradeoffs.";
      userPrompt = `Compare Option A: "${optA}" vs Option B: "${optB}" for the decision/goal: "${topic}".\n\n`;
      if (customContext && customContext.trim()) {
        userPrompt += `Additional context and user priorities: "${customContext}".\n`;
      }
    } else if (mode === 'swot') {
      schemaToUse = swotSchema;
      systemPrompt = "You are an expert business planner and strategic consultant. Conduct a thorough SWOT analysis (Strengths, Weaknesses, Opportunities, Threats) on the provided topic. Provide realistic, deep analytical insights for each quadrant, score their significance from 1 to 5, and deliver a definitive strategic verdict recommending whether to proceed, pivot, or stop, with clear justification.";
      userPrompt = `Perform a strategic SWOT analysis on: "${topic}".\n\n`;
      if (customContext && customContext.trim()) {
        userPrompt += `Additional context and user priorities: "${customContext}".\n`;
      }
    } else {
      return res.status(400).json({ error: "Invalid analysis mode." });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: schemaToUse,
        temperature: 0.3, // Slightly lower temperature for more consistent, analytical logical deduction
      }
    });

    if (!response.text) {
      throw new Error("No response text received from the Gemini model.");
    }

    const analysisResult = JSON.parse(response.text.trim());
    return res.json(analysisResult);

  } catch (error: any) {
    console.error("Gemini analysis error:", error);
    return res.status(500).json({
      error: "Error occurred during analysis: " + (error.message || error)
    });
  }
});

// Vite & Static file hosting setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: any, res: any) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`The Tiebreaker server running on http://localhost:${PORT}`);
  });
}

startServer();
