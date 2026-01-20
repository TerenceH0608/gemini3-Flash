
export interface Resolution {
  width: number;
  height: number;
  label: string;
}

export type CameraFacingMode = 'user' | 'environment';

export interface CameraState {
  isRecording: boolean;
  activeResolution: Resolution;
  facingMode: CameraFacingMode;
  isStreamReady: boolean;
  capturedPhotos: string[];
  aiAnalysis: string | null;
  isAnalyzing: boolean;
}

export const PRESET_RESOLUTIONS: Resolution[] = [
  { width: 3840, height: 2160, label: '4K Ultra HD' },
  { width: 2560, height: 1440, label: '2K Quad HD' },
  { width: 1920, height: 1080, label: '1080p Full HD' },
  { width: 1280, height: 720, label: '720p HD' }
];
