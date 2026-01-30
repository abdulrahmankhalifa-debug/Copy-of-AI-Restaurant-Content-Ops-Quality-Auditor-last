
import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_INSTRUCTIONS } from "../constants";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export async function processMenuImage(files: { base64: string; mimeType: string }[]) {
  const ai = getAIClient();
  
  // Create parts for each file provided
  const fileParts = files.map(file => ({
    inlineData: { data: file.base64, mimeType: file.mimeType }
  }));

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          ...fileParts,
          { text: "Extract and consolidate the menu data from all provided files (images, PDFs, or Excel sheets) as a single structured JSON array following the system instructions. Clean the data according to the terminology and formatting rules." }
        ]
      }
    ],
    config: {
      systemInstruction: SYSTEM_INSTRUCTIONS.PROCESSOR,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            "category name": { type: Type.STRING },
            "item name en*": { type: Type.STRING },
            "item name ar*": { type: Type.STRING },
            "item description ar": { type: Type.STRING },
            "item description en": { type: Type.STRING },
            "size name en*": { type: Type.STRING },
            "size Price*": { type: Type.STRING }
          },
          required: ["category name", "item name en*", "item name ar*", "size Price*"]
        }
      }
    }
  });

  return JSON.parse(response.text || "[]");
}

export async function auditMenu(urlAr: string, urlEn: string, base64Data: string, mimeType: string) {
  const ai = getAIClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: [
      {
        parts: [
          { inlineData: { data: base64Data, mimeType } },
          { text: `Audit this menu against:
          Arabic Website: ${urlAr}
          English Website: ${urlEn}
          
          Provide a detailed discrepancy report comparing the original image against both sites.` }
        ]
      }
    ],
    config: {
      systemInstruction: SYSTEM_INSTRUCTIONS.AUDITOR,
      responseMimeType: "application/json"
    }
  });

  return JSON.parse(response.text || "{}");
}
