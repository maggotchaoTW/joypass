import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysisResult } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const analyzeWishItem = async (wishTitle: string): Promise<AIAnalysisResult | null> => {
  if (!apiKey) {
    console.warn("No API Key found");
    return null;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze this wish list item: "${wishTitle}". Provide a category and an estimated price in TWD (New Taiwan Dollar, just the number).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, enum: ["Electronics", "Home", "Travel", "Fashion", "Education", "Hobby", "Other"] },
            estimatedPrice: { type: Type.NUMBER },
          },
          required: ["category", "estimatedPrice"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    
    return JSON.parse(text) as AIAnalysisResult;

  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return null;
  }
};