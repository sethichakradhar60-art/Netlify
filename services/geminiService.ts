import { GoogleGenAI } from "@google/genai";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateBuildLogStream = async function* (files: string[]) {
  const ai = getAiClient();
  const fileList = files.join(", ");
  
  const prompt = `
    You are a CI/CD build server for a modern web hosting platform like Netlify or Vercel. 
    User is deploying a project with these files: ${fileList}.
    
    Generate a realistic, step-by-step build log for this deployment.
    Include steps like:
    - Initializing build environment
    - Cloning repository (simulate this)
    - Detecting framework (guess based on file extensions, e.g., if .tsx -> React, .vue -> Vue, .html -> Static)
    - Installing dependencies (npm install)
    - Running build command
    - Optimizing assets
    - Uploading artifacts
    
    Make it look like a raw terminal output. Use technical jargon.
    
    IMPORTANT: The very last line MUST be a JSON object (and nothing else on that line) in this format:
    {"status": "success", "siteName": "adjective-noun", "framework": "detected_framework"}
    
    Where 'siteName' is a generated funny random name (like 'starlit-badger' or 'cosmic-pancake') and 'framework' is what you detected.
    
    Stream the response line by line if possible.
  `;

  try {
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    for await (const chunk of responseStream) {
      const text = chunk.text;
      if (text) {
        yield text;
      }
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    yield "Error: Build failed due to AI service disruption.\n";
    yield `{"status": "failed", "siteName": "unknown", "framework": "unknown"}`;
  }
};

export const generateSitePreview = async (name: string, framework: string): Promise<string> => {
  const ai = getAiClient();
  const prompt = `A modern, high-quality website landing page screenshot for a web project named "${name}". The project uses ${framework}. The design should be sleek, professional, and colorful. No browser chrome/window, just the website content.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: "4:3"
        }
      }
    });

    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData) {
           return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    // Fallback if no image part found
    return `https://picsum.photos/seed/${name}/800/600`;
  } catch (error) {
    console.error("Gemini Image Gen Error:", error);
    return `https://picsum.photos/seed/${name}/800/600`;
  }
};
