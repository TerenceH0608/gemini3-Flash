
import { GoogleGenAI, Type } from "@google/genai";
import { Quadrant, Task } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const geminiService = {
  /**
   * Suggest which quadrant a task belongs to based on title and description
   */
  async categorizeTask(title: string, description: string): Promise<Quadrant> {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `分析以下任务并根据艾森豪威尔矩阵归类：
      标题：${title}
      描述：${description}
      请只返回 Q1, Q2, Q3, 或 Q4 中的一个。
      Q1: 重要且紧急 (Do first)
      Q2: 重要但不紧急 (Schedule)
      Q3: 不重要但紧急 (Delegate)
      Q4: 不重要且不紧急 (Eliminate)`,
      config: {
        temperature: 0.1,
      },
    });

    const text = response.text.trim();
    if (text.includes('Q1')) return Quadrant.DO_FIRST;
    if (text.includes('Q2')) return Quadrant.SCHEDULE;
    if (text.includes('Q3')) return Quadrant.DELEGATE;
    if (text.includes('Q4')) return Quadrant.ELIMINATE;
    return Quadrant.SCHEDULE; // Default
  },

  /**
   * Break down a complex task into actionable sub-tasks
   */
  async breakDownTask(title: string, description: string): Promise<string[]> {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `将以下任务分解为 3-5 个具体的子任务：
      任务名：${title}
      描述：${description}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            }
          },
          required: ["steps"]
        }
      }
    });

    try {
      const data = JSON.parse(response.text);
      return data.steps;
    } catch {
      return ["无法解析AI建议的步骤"];
    }
  },

  /**
   * Get overall advice on the user's task list
   */
  async getCoachAdvice(tasks: Task[]): Promise<string> {
    const taskSummary = tasks.map(t => `- [${t.quadrant}] ${t.title} (${t.isCompleted ? '已完成' : '未完成'})`).join('\n');
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `你是一个高效能时间管理教练。基于以下任务清单，给出 100 字以内的专业建议：
      ${taskSummary}`,
      config: {
        temperature: 0.7,
      }
    });

    return response.text;
  }
};
