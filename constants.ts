
export const CONFIG = {
  MAX_VIDEO_SIZE_MB: 50,
  MAX_VIDEO_DURATION_SEC: 15,
  MIN_VIDEO_DURATION_SEC: 3,
  VEO_MODEL: 'veo-3.1-fast-generate-preview',
  GEMINI_MODEL: 'gemini-3-flash-preview'
};

export const STATUS_MESSAGES: Record<string, string> = {
  UPLOADING: "Transmitting your video to our AI engine...",
  ANALYZING: "Gemini is understanding the context and emotion of your moment...",
  GENERATING: "Veo is imagining the future of this scene...",
  COMPOSING: "Stitching your story together into a cinematic masterpiece...",
  ERROR: "Something went wrong in the storytelling process."
};
