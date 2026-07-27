
import { GoogleGenAI, Type } from "@google/genai";
import { PCRecommendationResponse, DiagnosisSession, AIContext, GroundingLink, PCBuild } from "../types";
import { db } from "./dbService";

const getContextPrompt = () => {
  const ctx = db.getAIContext();
  return `\n[User Memory Context]\n${ctx.memorySummary}\n[End Memory Context]\n`;
};

const extractGroundingLinks = (response: any): GroundingLink[] => {
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!chunks) return [];
  return chunks
    .filter((c: any) => c.web)
    .map((c: any) => ({
      uri: c.web.uri,
      title: c.web.title
    }));
};

export const getUpgradeAdvice = async (currentSpecs: string, budget: number): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Act as a Hardware Upgrade Specialist.
    Current System Specs: ${currentSpecs}
    Upgrade Budget: $${budget}
    
    Identify the main bottleneck. Suggest 3 specific component upgrades with estimated prices and performance gains.
    USE GOOGLE SEARCH to find actual current market prices and availability.
    
    Return JSON:
    {
      "bottleneck": "The main component holding back the system",
      "rationale": "Why this is the bottleneck",
      "upgrades": [
        { "part": "Component Name", "price": number, "gain": "Expected % improvement", "reason": "Why this part?" }
      ]
    }`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          bottleneck: { type: Type.STRING },
          rationale: { type: Type.STRING },
          upgrades: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                part: { type: Type.STRING },
                price: { type: Type.NUMBER },
                gain: { type: Type.STRING },
                reason: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });
  return JSON.parse(response.text || '{}');
};

export const analyzeGamePerformance = async (specs: string, game: string): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Act as a Benchmarking Expert.
    Hardware Specs: ${specs}
    Target Game/Software: ${game}
    
    Predict performance metrics (FPS at 1080p, 1440p, 4K) and quality settings (Low, Med, High, Ultra).
    USE GOOGLE SEARCH to find real-world benchmarks for these components in this game.
    
    Return JSON:
    {
      "summary": "Expert verdict on playability",
      "settings": "Recommended graphical settings",
      "metrics": [
        { "resolution": "1080p", "avgFps": number, "lowFps": number },
        { "resolution": "1440p", "avgFps": number, "lowFps": number },
        { "resolution": "4K", "avgFps": number, "lowFps": number }
      ],
      "potentialIssues": ["Stuttering risk", "VRAM limits", etc]
    }`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          settings: { type: Type.STRING },
          metrics: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                resolution: { type: Type.STRING },
                avgFps: { type: Type.NUMBER },
                lowFps: { type: Type.NUMBER }
              }
            }
          },
          potentialIssues: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    }
  });
  return JSON.parse(response.text || '{}');
};

export const checkBuildCompatibility = async (build: PCBuild): Promise<PCBuild['compatibility']> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const partsList = Object.entries(build.parts)
    .filter(([_, part]) => !!part)
    .map(([type, part]) => `${type}: ${part?.name} (${part?.specs})`)
    .join('\n');

  const prompt = `Act as a master PC builder. Analyze the following component list for physical and electrical compatibility.
    Components:
    ${partsList}

    USE GOOGLE SEARCH to verify socket compatibility (e.g. AM5 vs LGA1700), RAM types (DDR4 vs DDR5), power requirements, and case dimensions.
    
    Return a JSON object:
    {
      "isCompatible": boolean,
      "issues": string[], // Critical problems (won't work)
      "warnings": string[], // Potential problems (bottlenecks, tight space)
      "summary": string // Brief expert verdict
    }`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isCompatible: { type: Type.BOOLEAN },
            issues: { type: Type.ARRAY, items: { type: Type.STRING } },
            warnings: { type: Type.ARRAY, items: { type: Type.STRING } },
            summary: { type: Type.STRING }
          },
          required: ["isCompatible", "issues", "warnings", "summary"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return {
      isCompatible: true,
      issues: [],
      warnings: [],
      summary: "Basic compatibility check failed to connect. Ensure your socket types match."
    };
  }
};

export const editImage = async (base64Data: string, mimeType: string, prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: [{
      parts: [
        { inlineData: { data: base64Data, mimeType } },
        { text: `TRANSFORM THIS IMAGE: ${prompt}. You must generate and output the modified image data. Do not return the original image unchanged.` }
      ]
    }],
    config: {
      imageConfig: { aspectRatio: "1:1" }
    }
  });

  if (!response.candidates || response.candidates.length === 0) {
    throw new Error("The AI was unable to process this request. It may be blocked by safety filters.");
  }

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("The AI returned a text response instead of an edited image. Please try a more specific prompt.");
};

export const getDeepAnalysis = async (query: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `${getContextPrompt()}\nPerform a deep technical analysis of this query: ${query}`,
    config: {
      thinkingConfig: { thinkingBudget: 32768 }
    }
  });
  return response.text || "Analysis failed.";
};

export const getAdvancedRecommendation = async (
  input: string | object, 
  deepMode: boolean = false
): Promise<PCRecommendationResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const models = db.getModels();
  const parts = db.getParts();
  const context = getContextPrompt();

  const prompt = `${context}
    Act as a Senior PC Architect. Your goal is to guide the user to their perfect PC.
    User Input: ${typeof input === 'string' ? input : JSON.stringify(input)}
    
    Static Database Reference (Use as baseline only):
    - Prebuilt Models: ${JSON.stringify(models)}
    - Available Parts: ${JSON.stringify(parts)}

    MANDATORY SEARCH PROTOCOL:
    1. USE GOOGLE SEARCH to find real-time prices, current stock availability, and direct purchase URLs for the hardware.
    2. PRODUCT LINKS: For every recommended PC model or configuration, you MUST provide a 'purchaseUrl'.

    CONSTRAINTS:
    1. PROGRESSIVE DISCOVERY: If critical info is missing, set needsClarification=true.
    2. EXPERT SELECTION: Highlight exactly ONE model as "isBestChoice: true".

    Return the result in the specified JSON format.`;

  const config: any = {
    model: deepMode ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          analyzedNeeds: {
            type: Type.OBJECT,
            properties: {
              intent: { type: Type.STRING },
              usageType: { type: Type.STRING },
              budget: { type: Type.NUMBER },
              preferredType: { type: Type.STRING },
              priority: { type: Type.STRING },
              software: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["intent", "usageType", "budget", "preferredType", "priority", "software"]
          },
          minSpecs: { type: Type.STRING },
          recSpecs: { type: Type.STRING },
          needsClarification: { type: Type.BOOLEAN },
          clarificationQuestion: { type: Type.STRING },
          expertReasoning: {
            type: Type.OBJECT,
            properties: {
              whatMattersMost: { type: Type.STRING },
              whyThisSetup: { type: Type.STRING },
              tradeOffs: { type: Type.STRING }
            },
            required: ["whatMattersMost", "whyThisSetup", "tradeOffs"]
          },
          configurations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                parts: {
                  type: Type.OBJECT,
                  properties: {
                    cpu: { type: Type.STRING }, gpu: { type: Type.STRING }, ram: { type: Type.STRING },
                    storage: { type: Type.STRING }, psu: { type: Type.STRING }
                  },
                  required: ["cpu", "gpu", "ram", "storage", "psu"]
                },
                totalPrice: { type: Type.NUMBER },
                compatibilityScore: { type: Type.NUMBER },
                pros: { type: Type.ARRAY, items: { type: Type.STRING } },
                cons: { type: Type.ARRAY, items: { type: Type.STRING } },
                purchaseUrl: { type: Type.STRING }
              },
              required: ["id", "name", "description", "parts", "totalPrice", "compatibilityScore", "pros", "cons"]
            }
          },
          prebuiltMatches: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                brand: { type: Type.STRING },
                model: { type: Type.STRING },
                type: { type: Type.STRING },
                price: { type: Type.NUMBER },
                specs: {
                  type: Type.OBJECT,
                  properties: {
                    cpu: { type: Type.STRING }, gpu: { type: Type.STRING }, ram: { type: Type.STRING },
                    storage: { type: Type.STRING }, screen: { type: Type.STRING }
                  },
                  required: ["cpu", "gpu", "ram", "storage"]
                },
                suitabilityScore: { type: Type.NUMBER },
                reasoning: { type: Type.STRING },
                isBestChoice: { type: Type.BOOLEAN },
                purchaseUrl: { type: Type.STRING }
              },
              required: ["id", "brand", "model", "type", "price", "specs", "suitabilityScore", "reasoning"]
            }
          },
          explanation: { type: Type.STRING }
        },
        required: ["analyzedNeeds", "minSpecs", "recSpecs", "configurations", "prebuiltMatches", "explanation", "expertReasoning"]
      }
    }
  };

  if (deepMode) {
    config.config.thinkingConfig = { thinkingBudget: 32768 };
  }

  const response = await ai.models.generateContent(config);

  try {
    const text = response.text || '{}';
    const parsed = JSON.parse(text) as PCRecommendationResponse;
    parsed.groundingLinks = extractGroundingLinks(response);
    return parsed;
  } catch (e) {
    throw new Error("Invalid AI response. Our expert is recalculating...");
  }
};

export const startDiagnosis = async (problem: string, deepMode: boolean = false): Promise<DiagnosisSession> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Act as a senior hardware diagnostic expert. 
    Analyze the user's technical problem: "${problem}"
    
    GUIDELINE:
    - Every diagnostic step must be human-friendly.
    - DESCRIPTION FORMAT: You MUST follow this structure exactly for each step description: "Objective: [Why we do this] | Action: [Step-by-step instructions] | Outcome: [What the user should see if it works]".

    Return the diagnosis session in JSON format.`;

  const config: any = {
    model: deepMode ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          probableCause: { type: Type.STRING },
          requiresProfessional: { type: Type.BOOLEAN },
          riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
          symptomsAnalyzed: { type: Type.ARRAY, items: { type: Type.STRING } },
          steps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING }, title: { type: Type.STRING },
                description: { type: Type.STRING }, difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard", "Professional"] },
              },
              required: ["id", "title", "description", "difficulty"]
            }
          }
        },
        required: ["probableCause", "requiresProfessional", "riskLevel", "symptomsAnalyzed", "steps"]
      }
    }
  };

  const response = await ai.models.generateContent(config);

  try {
    const raw = JSON.parse(response.text || '{}');
    const session: DiagnosisSession = {
      id: crypto.randomUUID(),
      problemDescription: problem,
      probableCause: raw.probableCause,
      currentStepIndex: 0,
      steps: raw.steps.map((s: any) => ({ ...s, isCompleted: false })),
      status: 'active',
      requiresProfessional: raw.requiresProfessional,
      symptomsAnalyzed: raw.symptomsAnalyzed,
      riskLevel: raw.riskLevel
    };
    db.saveDiagnosisSession(session);
    return session;
  } catch (e) {
    throw new Error("Failed to generate diagnostic steps.");
  }
};

export const createChatSession = (systemInstruction: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: { 
      systemInstruction: systemInstruction,
      tools: [{ googleSearch: {} }]
    }
  });
};
