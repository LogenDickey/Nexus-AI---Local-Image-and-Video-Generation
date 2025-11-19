export enum MediaType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO'
}

export enum AspectRatio {
  SQUARE = '1:1',
  LANDSCAPE = '16:9',
  PORTRAIT = '9:16',
  STANDARD_LANDSCAPE = '4:3',
  STANDARD_PORTRAIT = '3:4'
}

export enum ModelProvider {
  GEMINI = 'Gemini Cloud (Fastest)',
  LOCAL_LTX = 'LTX Video (Local)',
  LOCAL_SD = 'Stable Diffusion XL (Local)',
  LOCAL_FLUX = 'Flux.1 (Local)'
}

export interface GenerationParams {
  prompt: string;
  aspectRatio: AspectRatio;
  provider: ModelProvider;
  mediaType: MediaType;
  referenceImage?: string | null;
  negativePrompt?: string;
  seed?: number;
}

export interface GeneratedAsset {
  id: string;
  type: MediaType;
  url: string;
  prompt: string;
  timestamp: number;
  aspectRatio: string;
  provider: string;
}

export interface TutorialStep {
  target: string;
  title: string;
  content: string;
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
}

export interface LocalSettings {
  endpoint: string;
  useAuth: boolean;
  apiKey?: string;
}