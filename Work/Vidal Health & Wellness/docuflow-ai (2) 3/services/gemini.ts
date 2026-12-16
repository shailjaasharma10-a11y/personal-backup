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
  // Mock fallback for when no API key is present (Development/Demo mode safety)
  if (!process.env.API_KEY) {
    console.warn("No API_KEY found. Returning mock data.");
    await new Promise(r => setTimeout(r, 50)); // Extremely fast fallback for snappier experience
    
    // Simple mock logic to help test the checklist functionality
    const name = file.name.toLowerCase();
    let mockType = "Unknown Document";
    if (name.includes("discharge")) mockType = "Discharge Summary";
    else if (name.includes("bill") || name.includes("invoice")) mockType = "Final Hospital Bill";
    else if (name.includes("receipt") || name.includes("proof")) mockType = "Payment Proof";

    return {
      title: "Analysis: " + file.name,
      summary: "This is a simulated analysis because no API Key was provided. In a real environment, Gemini would analyze the specific content of this file.",
      documentType: mockType,
      keyEntities: ["Acme Corp", "John Doe", "₹ 1,54,200", "2023-10-25"],
      actionItems: ["Approve payment", "File in expenses"],
      sentiment: "Neutral",
      confidenceScore: 0.95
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