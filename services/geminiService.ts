
import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

/**
 * Generates a Table of Contents (Chapter list) based on the book topic.
 */
export const generateOutline = async (topic: string, language: string, title: string): Promise<string[]> => {
  if (!apiKey) throw new Error("API Key not found");

  const prompt = `You are an expert book editor. Create a compelling Table of Contents (list of chapter titles only) for an E-book.
  Book Title: ${title}
  Topic: ${topic}
  Language: ${language}
  
  Return ONLY a JSON array of strings, where each string is a chapter title. Do not include "Chapter 1:" prefixes in the strings, just the titles.
  Example output: ["The Beginning", "The Middle", "The End"]`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    return JSON.parse(text) as string[];
  } catch (error) {
    console.error("Error generating outline:", error);
    throw error;
  }
};

/**
 * Generates content for a specific chapter.
 */
export const generateChapterContent = async (
  chapterTitle: string, 
  bookTitle: string, 
  topic: string, 
  language: string,
  existingContent: string = ""
): Promise<string> => {
  if (!apiKey) throw new Error("API Key not found");

  const context = existingContent 
    ? `Continue writing this chapter seamlessly. The previous content ended with: "${existingContent.slice(-1000)}..."`
    : `Start writing this chapter from the beginning.`;

  const prompt = `You are a professional author writing a book titled "${bookTitle}".
  
  Topic: ${topic}
  Chapter Title: ${chapterTitle}
  Language: ${language}
  
  Task: ${context}
  
  Guidelines:
  - Write approximately 600-1000 words.
  - Use engaging, high-quality prose suitable for a published book.
  - Use proper Markdown formatting (## for subheadings, *italics* for emphasis).
  - Do NOT repeat the chapter title at the top.
  - Maintain a consistent tone.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "";
  } catch (error) {
    console.error("Error generating chapter:", error);
    throw error;
  }
};

/**
 * Generates a book cover image.
 */
export const generateCoverImage = async (title: string, subtitle: string, topic: string): Promise<string> => {
  if (!apiKey) throw new Error("API Key not found");

  const prompt = `A professional, bestseller-quality book cover design for a book titled "${title}" about ${topic}. 
  Style: Minimalist, sophisticated, conceptual art. 
  The image should be vertical (aspect ratio 2:3).
  Do NOT include any text, letters, or words on the image itself. Focus purely on the visual metaphor and background art.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: prompt,
    });

    // Check for inline data in the response parts
    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
           return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("No image data returned from Gemini.");
  } catch (error) {
    console.error("Error generating cover:", error);
    throw error;
  }
};

/**
 * Generates an illustration for a specific scene in a chapter.
 */
export const generateIllustration = async (sceneDescription: string, bookTitle: string, styleTopic: string): Promise<string> => {
  if (!apiKey) throw new Error("API Key not found");

  // If the selection is too short, we add context.
  const prompt = `Create a beautiful, artistic book illustration.
  Book Title: ${bookTitle}
  Theme/Topic: ${styleTopic}
  
  Scene to illustrate: "${sceneDescription}"
  
  Style: High-quality digital art, evocative, suitable for a book interior illustration. Landscape aspect ratio (16:9) or Square (1:1).
  Do NOT include text inside the image.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: prompt,
    });

    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
           return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("No image data returned.");
  } catch (error) {
    console.error("Error generating illustration:", error);
    throw error;
  }
};
