
import { GoogleGenAI } from "@google/genai";
import { CONFIG } from "../constants";

export async function extendVideo(
  lastFrameBase64: string,
  mimeType: string,
  prompt: string
): Promise<string> {
  // Check for API key selection
  const hasKey = await window.aistudio.hasSelectedApiKey();
  if (!hasKey) {
    await window.aistudio.openSelectKey();
    // Proceed assuming the user will select a key in the dialog
  }

  // Always create a new instance to ensure we use the latest API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  try {
    // Start video generation operation using the last frame of the original video
    // as the starting point for the extension.
    let operation = await ai.models.generateVideos({
      model: CONFIG.VEO_MODEL,
      prompt: prompt,
      image: {
        imageBytes: lastFrameBase64,
        mimeType: 'image/jpeg' // We extract as JPEG for consistency
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    // Poll for completion
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
      throw new Error("Video generation completed but no video URI was returned.");
    }

    // Fetch the final video bytes using the API key
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    if (!response.ok) {
      if (response.status === 404) {
        // Handle specific race condition / invalid key error mentioned in instructions
        await window.aistudio.openSelectKey();
        throw new Error("API key invalid or not found. Please select a valid paid project key.");
      }
      throw new Error(`Failed to download generated video: ${response.statusText}`);
    }
    
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch (err: any) {
    if (err.message?.includes("Requested entity was not found")) {
      await window.aistudio.openSelectKey();
    }
    throw err;
  }
}
