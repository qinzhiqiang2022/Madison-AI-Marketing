import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateContent(model: string, contents: any, config?: any) {
  try {
    const response = await ai.models.generateContent({
      model,
      contents,
      config,
    });
    return response.text;
  } catch (e) {
    console.error("Gemini API Error", e);
    throw e;
  }
}

export async function streamContent(model: string, contents: any, config?: any) {
  try {
    const response = await ai.models.generateContentStream({
      model,
      contents,
      config,
    });
    return response;
  } catch (e) {
    console.error("Gemini API Error", e);
    throw e;
  }
}
