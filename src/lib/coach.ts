import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getCoachFeedback(task: string, state: 'working' | 'break' | 'finished', sessionCount: number) {
  const prompt = `
    You are a supportive but firm productivity coach named FocusFlow.
    Current Task: "${task}"
    Current State: ${state}
    Sessions Completed Today: ${sessionCount}

    Provide a short, punchy, and encouraging message (max 2 sentences).
    If they are working, keep them focused.
    If they are on a break, remind them to actually rest (no screens!).
    If they just finished, congratulate them and suggest a small reward.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "Keep going, you're doing great!";
  } catch (error) {
    console.error("Coach error:", error);
    return "Stay focused and keep pushing forward!";
  }
}
