import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

// Helper to convert File to base64
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } } | { text: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64,")
      const base64Content = base64Data.split(',')[1];

      resolve({
        inlineData: {
          data: base64Content,
          mimeType: file.type
        }
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeDocument = async (file: File): Promise<AnalysisResult> => {
  // ALWAYS return mock data for this session to bypass API Key requirements
  const useMockData = true;

  if (useMockData || !process.env.API_KEY) {
    if (!process.env.API_KEY) console.warn("No API_KEY found. Returning mock data.");
    await new Promise(r => setTimeout(r, 1500)); // Cinematic delay

    // Enhanced mock logic for happy path
    const name = file.name.toLowerCase();
    let mockType = "Unknown Document";

    //Heuristic to auto-categorize based on filename
    if (name.includes("discharge")) mockType = "Discharge Summary";
    else if (name.includes("bill") || name.includes("invoice")) mockType = "Hospital Bill";
    else if (name.includes("id") || name.includes("proof") || name.includes("card")) mockType = "ID Proof";
    else if (name.includes("lab") || name.includes("report")) mockType = "Lab Report";

    // If still unknown, assign based on order or random to help user progress? 
    // For now, let's trust the user names the files reasonably well, or we can default to one of the criticals if completely unknown to unblock
    if (mockType === "Unknown Document") {
      // Fallback to help user pass the gate if they upload random files
      // This is a "god mode" helper for the demo
      mockType = "Hospital Bill";
    }

    return {
      title: "Analyzed: " + file.name,
      summary: "Simulated analysis: This document appears to be valid and contains necessary claim information.",
      documentType: mockType,
      keyEntities: ["Patient: Shailja Sharma", "Hospital: City Care", "Amount: ₹ 1,54,200", "Date: 2023-10-25"],
      actionItems: ["Verify coverage limits", "Check room rent capping"],
      sentiment: "Neutral",
      confidenceScore: 0.98
    };
  }

  // Initialize Gemini API with the recommended model for complex text/reasoning tasks
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const modelId = "gemini-3-pro-preview";

  const filePart = await fileToGenerativePart(file);

  const prompt = `
    Analyze the attached document. 
    Provide a structured analysis including:
    1. A concise title describing the document.
    2. A brief executive summary (max 3 sentences).
    3. The type of document. STRICTLY categorize into one of these if applicable: "Discharge Summary", "Final Hospital Bill", "Payment Proof". If it doesn't match these, use a descriptive term like "Lab Report", "Prescription", "ID Card".
    4. Key entities identified (names, dates, organizations, monetary values). Ensure all monetary values are in INR (₹) if applicable or specify currency.
    5. Actionable items or next steps implied by the document.
    6. Overall sentiment (Positive, Neutral, Negative).
    7. A confidence score (0-1) representing how well you understood the document.
    
    Return the response in JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          filePart as any,
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            documentType: { type: Type.STRING },
            keyEntities: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            actionItems: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            sentiment: {
              type: Type.STRING,
              enum: ["Positive", "Neutral", "Negative"]
            },
            confidenceScore: { type: Type.NUMBER }
          },
          required: ["title", "summary", "documentType", "keyEntities", "actionItems", "sentiment", "confidenceScore"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};