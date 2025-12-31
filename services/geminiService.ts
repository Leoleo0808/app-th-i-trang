import { GoogleGenAI, Type } from "@google/genai";
import { GenerationConfig, LookbookConfig } from "../types";
import { fileToBase64 } from "../utils";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateVirtualTryOn = async (config: GenerationConfig): Promise<string> => {
  if (!config.modelImage || !config.garmentImage) {
    throw new Error("Missing images");
  }

  const modelBase64 = await fileToBase64(config.modelImage);
  const garmentBase64 = await fileToBase64(config.garmentImage);
  
  const contentsParts: any[] = [
    {
      inlineData: {
        mimeType: config.modelImage.type || 'image/jpeg',
        data: modelBase64,
      },
    },
    {
      inlineData: {
        mimeType: config.garmentImage.type || 'image/jpeg',
        data: garmentBase64,
      },
    }
  ];

  let backgroundInstruction = config.background;
  if (config.customBackgroundImage) {
    const bgBase64 = await fileToBase64(config.customBackgroundImage);
    contentsParts.push({
      inlineData: {
        mimeType: config.customBackgroundImage.type || 'image/jpeg',
        data: bgBase64,
      },
    });
    backgroundInstruction = "Use the provided background image as the environment for the photo.";
  }

  const prompt = `
    Act as a professional high-end fashion photographer and photo editor.
    TASK: Generate a photorealistic image of the PERSON from the first image wearing the GARMENT from the second image.
    REQUIREMENTS:
    - Retain the facial features, hair, and body shape of the PERSON in the first image exactly.
    - Warping: Fit the GARMENT naturally onto the person's body posture. Handle folds, shadows, and texture realistically.
    - Pose: ${config.pose}.
    - Lighting: Apply ${config.lighting}.
    - Background: ${backgroundInstruction}.
    - Additional Context: ${config.customPrompt}.
    - Aspect Ratio: ${config.aspectRatio}.
    - Quality: 4k, highly detailed, masterpiece, fashion magazine quality.
  `;

  contentsParts.push({ text: prompt });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: contentsParts },
      config: {
        imageConfig: { aspectRatio: config.aspectRatio }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export type IsolationType = 'subject' | 'garment' | 'accessory';

export const removeBackground = async (
  imageFile: File, 
  type: IsolationType = 'subject', 
  description: string = '',
  backgroundPrompt: string = ''
): Promise<string> => {
  const imageBase64 = await fileToBase64(imageFile);
  let specificTask = "";
  let backgroundRequirement = backgroundPrompt ? `Place the isolated items onto a background described as: "${backgroundPrompt}".` : "Place the isolated item on a pure white background (#FFFFFF).";

  if (type === 'subject') {
    specificTask = `
      EXTRACT ALL ITEMS: Identify and isolate every piece of clothing and accessory worn by the person.
      CRITICAL - NO HUMANS: Completely remove the human model. NO skin, face, hands, or legs visible.
      ARRANGEMENT: Organize the isolated items into a professional "LOOKBOOK FLATLAY".
    `;
  } else if (type === 'garment') {
    specificTask = description ? `Extract: "${description}". Remove human and background.` : "Extract main garment. Remove human and background.";
  } else if (type === 'accessory') {
    specificTask = description ? `Extract: "${description}". Remove human and background.` : "Extract main accessory. Remove human and background.";
  }

  const prompt = `
    Act as a professional product photographer.
    PRIMARY TASK: ${specificTask}
    ENVIRONMENT: ${backgroundRequirement}
    REQUIREMENTS: High-end professional studio quality, sharp edges, luxury branding look.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ inlineData: { mimeType: imageFile.type || 'image/jpeg', data: imageBase64 } }, { text: prompt }]
      }
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateLookbook = async (config: LookbookConfig): Promise<string> => {
  const parts: any[] = [];
  let itemDetails = "";
  const processInput = async (file: File | null, label: string, description: string) => {
    if (file) {
      const base64 = await fileToBase64(file);
      parts.push({ inlineData: { mimeType: file.type || 'image/jpeg', data: base64 } });
      itemDetails += `- ${label}: ${description || 'No description'}.\n`;
    }
  };
  await processInput(config.top.image, "Top", config.top.description);
  await processInput(config.bottom.image, "Bottom", config.bottom.description);
  await processInput(config.fullBody.image, "Full Body", config.fullBody.description);
  await processInput(config.shoes.image, "Shoes", config.shoes.description);
  await processInput(config.bag.image, "Bag", config.bag.description);
  await processInput(config.accessory.image, "Accessory", config.accessory.description);
  if (config.logo.image) {
     const base64 = await fileToBase64(config.logo.image);
     parts.push({ inlineData: { mimeType: config.logo.image.type || 'image/jpeg', data: base64 } });
  }
  if (config.modelReferenceImage) {
     const base64 = await fileToBase64(config.modelReferenceImage);
     parts.push({ inlineData: { mimeType: config.modelReferenceImage.type || 'image/jpeg', data: base64 } });
  }

  const prompt = `
    Act as a Creative Director. Create a high-end fashion magazine lookbook image.
    MODE: ${config.mode}
    ITEMS: ${itemDetails}
    STYLE: High fashion, 8k, editorial layout, premium typography.
    ASPECT RATIO: ${config.aspectRatio}.
  `;
  parts.push({ text: prompt });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
      config: { imageConfig: { aspectRatio: config.aspectRatio } }
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    throw new Error("No lookbook generated.");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateVideoPrompts = async (image: File, targetModel: string, count: number): Promise<string[]> => {
  const imageBase64 = await fileToBase64(image);
  
  const totalDuration = targetModel === 'Veo3' ? '8s' : '6s';
  const actionCount = targetModel === 'Veo3' ? 4 : 3;
  const grokMention = targetModel === 'Sora2' ? 'specifically for Grok AI using Sora' : '';

  const prompt = `
    Act as an Expert AI Video Director specializing in High-End Fashion Cinematography.
    Analyze the uploaded fashion image. Write exactly ${count} professional video generation prompts for ${targetModel} (${totalDuration}). ${grokMention}

    STRICT CINEMATIC DIRECTION:
    - ATMOSPHERE: Elegant, refined ("thanh thoát"), natural, and professional. 8k photorealistic.
    - BACKGROUND: The background MUST remain COMPLETELY STATIONARY and STATIC (Background đứng yên).
    - DYNAMICS: Rapid scene changes every 2 seconds via HARD CUTS (cắt chuyển cảnh). Jump between distinct camera angles.

    MODEL BEHAVIOR & EXPRESSIONS:
    - NATURAL: The model moves naturally like a normal person, not an over-acting model. Avoid exaggerated emotions.
    - SMILES: Genuine, warm smiles that appear spontaneously.
    - MOVEMENT: Graceful but realistic behavior. Subtle head tilts, natural hand movements, and soft turns.
    - FOCUS ON GARMENT: At least one [Action] per prompt must be a "faceless/headless" shot (không quay mặt) focusing on the fabric's drape, texture, and flow to highlight material quality.

    ACTION & TIMING FORMAT (MANDATORY):
    - For ${targetModel}, provide exactly ${actionCount} [Action] segments per prompt.
    - Each [Action] MUST be exactly 2 seconds long with precise timestamp ranges (00:XX-00:XX).

    REQUIRED TIMING STRUCTURE:
    - Veo3 (8s): 
      * [Action (00:00-00:02)]: [Hard cut to angle 1, model smiles naturally at the camera.]
      * [Action (00:02-00:04)]: [Hard cut to angle 2, headless shot focusing on the garment's material and flow as she moves.]
      * [Action (00:04-00:06)]: [Hard cut to angle 3, side profile, she naturally brushes her hair while looking away.]
      * [Action (00:06-00:08)]: [Hard cut to angle 4, final natural pose with a gentle glance back at the lens.]
    - Sora2 (6s):
      * [Action (00:00-00:02)]: [Hard cut to angle 1, model introductory movement with a natural smile.]
      * [Action (00:02-00:04)]: [Hard cut to angle 2, faceless close-up on garment details like stitching or texture.]
      * [Action (00:04-00:06)]: [Hard cut to angle 3, finishing with a graceful, spontaneous movement.]

    EXCLUSIONS:
    - NO audio, NO text, NO overlays.
    - NO background movement.
    - NO exaggerated "nheo mắt" (squinting) or forced cuteness. Keep it professional and natural.

    Example prompt style:
    "Raw 8k cinematic fashion video. Static indoor background. Model in [Outfit Description]. [Action (00:00-00:02): Hard cut to a medium shot, the model gives a genuine, warm smile.] [Action (00:02-00:04): Hard cut to a headless low-angle, focusing on the fabric's movement as she sways naturally.] [Action (00:04-00:06): Hard cut to a profile view, she moves gracefully while adjusting her shoulder.] [Action (00:06-00:08): Hard cut to a medium close-up, finishing with a natural, engaging look.] Background is perfectly still."

    OUTPUT FORMAT: Return a JSON object with a 'prompts' array containing strings.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: image.type || 'image/jpeg', data: imageBase64 } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            prompts: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["prompts"]
        }
      }
    });

    const json = JSON.parse(response.text || '{"prompts":[]}');
    return json.prompts;
  } catch (error) {
    console.error("Gemini Video Prompt Error:", error);
    throw error;
  }
};