
import { GoogleGenAI, Type } from "@google/genai";
import { Narrative } from "../types";
import { CONFIG } from "../constants";

export async function analyzeVideoAndGenerateNarrative(
  videoBase64: string,
  mimeType: string,
  userPrompt: string | null
): Promise<Narrative> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const systemInstruction = `
    You are a master film editor and storyteller. 
    Analyze the provided video moment and create a compelling narrative extension.
    If the user provided guidance, incorporate it into the tone.
    Output MUST be in JSON format.
  `;

  const prompt = `
    Analyze this video. 
    ${userPrompt ? `User's requested direction: ${userPrompt}` : 'Create a creative, high-impact extension.'}
    
    Return a JSON object with:
    - "before": A short setup description of what happened 5 seconds before this clip.
    - "current": A summary of what is happening in this clip.
    - "after": A continuation description of what happens 7 seconds after this clip ends.
    - "tone": A single word describing the vibe (e.g., Dramatic, Comedic, Epic).
  `;

  const response = await ai.models.generateContent({
    model: CONFIG.GEMINI_MODEL,
    contents: [
      {
        parts: [
          { inlineData: { data: videoBase64, mimeType: mimeType } },
          { text: prompt }
        ]
      }
    ],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          before: { type: Type.STRING },
          current: { type: Type.STRING },
          after: { type: Type.STRING },
          tone: { type: Type.STRING }
        },
        required: ["before", "current", "after", "tone"]
      }
    }
  });

  try {
    const text = response.text;
    return JSON.parse(text) as Narrative;
  } catch (e) {
    console.error("Failed to parse narrative:", e);
    throw new Error("Could not generate a coherent story for this video.");
  }
}
