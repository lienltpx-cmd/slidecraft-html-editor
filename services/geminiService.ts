import { GoogleGenAI } from "@google/genai";

export const rewriteText = async (text: string, apiKey: string, instruction: string): Promise<string> => {
  if (!apiKey) throw new Error("API Key is missing");

  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Rewrite the following text to be more ${instruction}. Keep the length similar. Do not add quotes. Text: "${text}"`,
      config: {
        systemInstruction: "You are a professional editor helping to polish presentation slides.",
        thinkingConfig: { thinkingBudget: 0 } 
      }
    });

    return response.text || text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};