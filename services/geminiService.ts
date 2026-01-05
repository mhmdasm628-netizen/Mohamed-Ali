import { GoogleGenAI, Type, Schema } from "@google/genai";
import { StoryRequest, StoryBoardResponse, Scene } from "../types";

// Helper to clean JSON response
const cleanJsonResponse = (text: string): string => {
  return text.replace(/```json/g, "").replace(/```/g, "").trim();
};

const assetSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    type: { type: Type.STRING },
    persona: { type: Type.STRING },
    description: { type: Type.STRING },
    imagePrompt: { type: Type.STRING }
  },
  required: ["name", "type", "persona", "description", "imagePrompt"]
};

const sceneSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    sceneNumber: { type: Type.INTEGER },
    location: { type: Type.STRING },
    actionDescription: { type: Type.STRING },
    lighting: { type: Type.STRING },
    cameraAngle: { type: Type.STRING },
    imagePrompt: { type: Type.STRING },
    animationPrompt: { 
      type: Type.STRING, 
      description: "MANDATORY: Integrated AI Video Instruction. MUST specify WHO is speaking. Format: '[Visual actions and camera]. AUDIO/SPEECH: [Character Name] says with [Emotion]: \"[Dialogue]\"'." 
    },
    dialogue: { 
      type: Type.ARRAY, 
      items: {
        type: Type.OBJECT,
        properties: {
          character: { type: Type.STRING },
          text: { type: Type.STRING }
        },
        required: ["character", "text"]
      }
    }
  },
  required: ["sceneNumber", "location", "actionDescription", "lighting", "cameraAngle", "imagePrompt", "animationPrompt", "dialogue"]
};

const initialBatchSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    summary: { type: Type.STRING },
    assets: { type: Type.ARRAY, items: assetSchema },
    scenes: { type: Type.ARRAY, items: sceneSchema }
  },
  required: ["title", "summary", "assets", "scenes"]
};

const followUpBatchSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    scenes: { type: Type.ARRAY, items: sceneSchema }
  },
  required: ["scenes"]
};

const BATCH_SIZE = 8;

export const generateStoryBoard = async (
  request: StoryRequest, 
  onProgress?: (msg: string) => void
): Promise<StoryBoardResponse> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing.");

  const ai = new GoogleGenAI({ apiKey });
  const modelName = "gemini-3-flash-preview";

  const systemInstruction = `
    You are a professional Hollywood Screenwriter and AI Animation Director.
    Your goal is to create a SEAMLESS, NON-REPETITIVE script where the animation prompt acts as a master instruction for AI Video generators.
    
    CRITICAL INTEGRATION RULE:
    The 'animationPrompt' field is the MOST IMPORTANT. It must combine Visuals and Audio (Dialogue) in a single technical instruction.
    - It MUST explicitly state WHICH character is speaking.
    - Format example: "The camera pans left as [Character Name] walks into the frame. AUDIO: [Character Name] speaks in a [Emotion] tone, saying: '[Full Dialogue Text]'."
    - This allows AI video tools with lip-sync capabilities to understand the scene fully.
    
    STORY RULES:
    1. NEVER repeat previous dialogue or actions.
    2. Advance the plot in every single scene. 
    3. LANGUAGE: User-facing text in ${request.language}. AI Technical prompts (imagePrompt, animationPrompt) in English for AI compatibility.
  `;

  // --- STAGE 1: INITIAL BATCH ---
  onProgress?.("جاري تصميم الشخصيات وبناء المشاهد الأولى...");
  
  const initialCount = Math.min(request.sceneCount, BATCH_SIZE);
  
  const initialResponse = await ai.models.generateContent({
    model: modelName,
    contents: [{ role: "user", parts: [{ text: `Start a cinematic story: ${request.concept}. Style: ${request.style}. Generate scenes 1 to ${initialCount}. Ensure the animationPrompt clearly identifies the speaking character for the AI.` }] }],
    config: { systemInstruction, responseMimeType: "application/json", responseSchema: initialBatchSchema }
  });

  const result = JSON.parse(cleanJsonResponse(initialResponse.text)) as StoryBoardResponse;

  // --- STAGE 2: SEQUENTIAL GENERATION ---
  let currentCount = result.scenes.length;
  
  while (currentCount < request.sceneCount) {
    const remaining = request.sceneCount - currentCount;
    const nextBatchCount = Math.min(remaining, BATCH_SIZE);
    const startScene = currentCount + 1;

    const sceneHistory = result.scenes.slice(-5).map(s => `Scene ${s.sceneNumber}: ${s.actionDescription}`).join(" | ");

    onProgress?.(`جاري تأليف المشاهد (${startScene} إلى ${currentCount + nextBatchCount})...`);

    const followUpResponse = await ai.models.generateContent({
      model: modelName,
      contents: [{ 
        role: "user", 
        parts: [{ text: `CONTINUE THE MOVIE "${result.title}". 
          PREVIOUS ACTION: ${sceneHistory}. 
          ASSETS: ${JSON.stringify(result.assets)}.
          TASK: Generate scenes ${startScene} to ${currentCount + nextBatchCount}. 
          REMINDER: The 'animationPrompt' MUST include the character name and their specific dialogue lines.` }] 
      }],
      config: { systemInstruction, responseMimeType: "application/json", responseSchema: followUpBatchSchema }
    });

    if (followUpResponse.text) {
      const batchData = JSON.parse(cleanJsonResponse(followUpResponse.text));
      result.scenes.push(...batchData.scenes);
      currentCount = result.scenes.length;
    } else {
      break;
    }
  }

  return result;
};