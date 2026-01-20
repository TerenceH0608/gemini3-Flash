
import { GoogleGenAI } from "@google/genai";

export const analyzeScene = async (base64Image: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image.split(',')[1] || base64Image,
            },
          },
          { text: "Analyze this camera frame. Describe the scene, lighting conditions, and suggest optimal camera settings (ISO/Exposure) briefly in Chinese." }
        ]
      }
    });
    
    return response.text || "无法识别场景";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "AI 分析失败，请检查网络或 API Key";
  }
};
