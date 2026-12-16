import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// System instruction to give the persona of an Audit Companion
const SYSTEM_INSTRUCTION = `
You are a helpful, professional, and concise Audit Companion AI assistant for an insurance claim dashboard.
The user is currently viewing Claim #CLM-88219.
The current active step is "Document Collection".
Your goal is to assist the user with questions about their claim, policy coverage, exclusions, and the upload process.
Keep answers brief and friendly. Use emojis sparingly but effectively to sound approachable.
`;

let chatSession: Chat | null = null;

export const getChatSession = (): Chat => {
  if (!chatSession) {
    chatSession = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });
  }
  return chatSession;
};

export const sendMessageToGemini = async (message: string): Promise<string> => {
  try {
    const session = getChatSession();
    const result: GenerateContentResponse = await session.sendMessage({ message });
    return result.text || "I'm having trouble understanding that right now.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I am currently unable to connect to the audit server. Please try again later.";
  }
};