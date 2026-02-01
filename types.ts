
export enum AppStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ANALYZING = 'ANALYZING',
  GENERATING = 'GENERATING',
  COMPOSING = 'COMPOSING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface Narrative {
  before: string;
  current: string;
  after: string;
  tone: string;
}

export interface VideoMetadata {
  duration: number;
  format: string;
  size: number;
  name: string;
}

export interface ProcessingResult {
  originalUrl: string;
  extendedUrl: string;
  narrative: Narrative;
  metadata: {
    originalDuration: number;
    extendedDuration: number;
    processingTime: number;
  };
}
