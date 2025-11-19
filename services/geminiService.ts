import { GoogleGenAI, Modality } from "@google/genai";
import { AspectRatio, ModelProvider } from "../types";

const getClient = (): GoogleGenAI => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found. Please ensure you are in a valid environment.");
  }
  return new GoogleGenAI({ apiKey });
};

// Helper to strip base64 prefix
const stripBase64 = (dataUrl: string) => dataUrl.split(',')[1];

export const generateImage = async (
  prompt: string, 
  aspectRatio: AspectRatio, 
  referenceImage?: string | null
): Promise<string> => {
  const ai = getClient();
  
  // If we have a reference image, we use Gemini Flash Image for editing/variation tasks
  if (referenceImage) {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: stripBase64(referenceImage),
              mimeType: 'image/jpeg', // Assuming JPEG for simplicity, ideally detect from string
            },
          },
          {
            text: prompt || "Generate an image based on this reference.",
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const base64ImageBytes = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64ImageBytes) {
      throw new Error("Failed to generate image from reference.");
    }
    return `data:image/png;base64,${base64ImageBytes}`;
  }

  // Standard Text-to-Image using Imagen
  const response = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt: prompt,
    config: {
      numberOfImages: 1,
      outputMimeType: 'image/jpeg',
      aspectRatio: aspectRatio,
    },
  });

  const base64ImageBytes = response.generatedImages?.[0]?.image?.imageBytes;
  if (!base64ImageBytes) {
    throw new Error("Failed to generate image: No image data returned.");
  }

  return `data:image/jpeg;base64,${base64ImageBytes}`;
};

export const generateVideo = async (
  prompt: string, 
  aspectRatio: AspectRatio,
  referenceImage?: string | null
): Promise<string> => {
  const ai = getClient();

  // Veo Configuration
  const veoConfig: any = {
    numberOfVideos: 1,
    resolution: '720p',
    aspectRatio: aspectRatio === AspectRatio.PORTRAIT ? '9:16' : '16:9'
  };

  let operation;

  if (referenceImage) {
    // Image-to-Video
    operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt, // Optional for I2V but recommended
      image: {
        imageBytes: stripBase64(referenceImage),
        mimeType: 'image/jpeg', 
      },
      config: veoConfig
    });
  } else {
    // Text-to-Video
    operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: veoConfig
    });
  }

  // Polling loop
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) {
    throw new Error("Video generation failed: No URI returned.");
  }

  const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
  if (!response.ok) {
    throw new Error(`Failed to download video: ${response.statusText}`);
  }
  
  const blob = await response.blob();
  return URL.createObjectURL(blob);
};

export const generateLocal = async (
  endpoint: string,
  prompt: string,
  provider: ModelProvider,
  referenceImage?: string | null
): Promise<string> => {
    // This attempts to connect to a local server (e.g., simple-sd-api or comfyu-api wrapper)
    // Expects a standard POST /generate payload
    try {
        const body = {
            prompt,
            model: provider,
            image: referenceImage,
        };

        const res = await fetch(`${endpoint}/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        if (!res.ok) throw new Error(`Local Server Error: ${res.statusText}`);
        const data = await res.json();
        
        if (data.image) return `data:image/png;base64,${data.image}`;
        if (data.video) return `data:video/mp4;base64,${data.video}`;
        if (data.url) return data.url; // If local server returns a hosted URL
        
        throw new Error("Invalid response from local server");
    } catch (e) {
        throw new Error(`Could not connect to local model at ${endpoint}. Please ensure your local server script is running.`);
    }
};

export const checkApiKey = async (): Promise<void> => {
    // @ts-ignore
    if (window.aistudio && window.aistudio.openSelectKey) {
        // @ts-ignore
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
             // @ts-ignore
            await window.aistudio.openSelectKey();
        }
    }
}