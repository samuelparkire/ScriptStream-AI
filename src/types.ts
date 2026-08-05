export type StudioMode = 'tts' | 'video' | 'storyboard' | 'history';

export interface VoiceOption {
  id: string;
  name: string;
  gender: 'Female' | 'Male' | 'Neutral';
  description: string;
  recommendedStyles: string[];
}

export interface TTSRequest {
  text: string;
  voice: string;
  emotion?: string;
  speed?: number;
  speakerType: 'single' | 'multi';
  multiSpeakers?: Array<{ speaker: string; voice: string }>;
}

export interface TTSResult {
  id: string;
  title: string;
  text: string;
  audioUrl: string;
  voice: string;
  durationEstimate: number;
  createdAt: string;
  emotion?: string;
}

export interface Scene {
  sceneNumber: number;
  duration: number; // in seconds
  narration: string;
  visualPrompt: string;
  cameraMotion: string;
  voiceEmotion?: string;
  imageUrl?: string;
  audioUrl?: string;
  videoUrl?: string;
  isGeneratingImage?: boolean;
  isGeneratingAudio?: boolean;
  isGeneratingVideo?: boolean;
}

export interface StoryboardProject {
  id: string;
  title: string;
  summary: string;
  style: string;
  aspectRatio: '16:9' | '9:16' | '1:1';
  voice: string;
  scenes: Scene[];
  totalDuration: number;
  createdAt: string;
}

export interface EnhancedPromptResult {
  cinematicPrompt: string;
  creativePrompt: string;
  actionPrompt: string;
  recommendedScript: string;
  cameraNotes: string;
  lightingNotes: string;
}

export interface VideoGenerationJob {
  id: string;
  prompt: string;
  style: string;
  aspectRatio: '16:9' | '9:16' | '1:1';
  resolution: '720p' | '1080p';
  operationName?: string;
  status: 'idle' | 'generating_image' | 'starting_video' | 'polling' | 'completed' | 'failed';
  progressMessage: string;
  imageUrl?: string;
  videoUrl?: string;
  error?: string;
  createdAt: string;
}
